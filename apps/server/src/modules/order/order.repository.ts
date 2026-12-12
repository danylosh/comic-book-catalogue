import type { OrderStatus, Prisma } from "@comic-book-catalogue/db";
import type {
	OrderFindManyInput,
	OrderGetAllResult,
	OrderRecord,
} from "@comic-book-catalogue/types/order/repository";
import { HTTPException } from "hono/http-exception";

import { db } from "../../db";
import { orderSelector } from "./utils/order.utils.selector";

const getAll = async (
	input: OrderFindManyInput = {},
): Promise<OrderGetAllResult> => {
	const [orders, total] = await Promise.all([
		db.order.findMany({
			...input,
			select: orderSelector.getAllSelector(),
		}),
		db.order.count({ where: input.where }),
	]);

	return { orders, total };
};

const getById = async (
	where: Prisma.OrderWhereUniqueInput,
): Promise<OrderRecord | null> => {
	return db.order.findUnique({
		where,
		select: orderSelector.getByIdSelector(),
	});
};

type StockItem = { bookId: string; quantity: number };

// Takes books out of stock. Fails if there are not enough copies.
const takeStock = async (tx: Prisma.TransactionClient, items: StockItem[]) => {
	// Same order every time, so two orders cannot deadlock each other
	const sorted = [...items].sort((a, b) => a.bookId.localeCompare(b.bookId));

	for (const { bookId, quantity } of sorted) {
		const { count } = await tx.book.updateMany({
			where: { id: bookId, stock: { gte: quantity } },
			data: { stock: { decrement: quantity } },
		});

		if (count === 0) {
			throw new HTTPException(409, { message: "Not enough stock" });
		}
	}
};

const create = async (
	data: Prisma.OrderCreateInput,
	items: StockItem[],
): Promise<OrderRecord> => {
	return db.$transaction(async (tx) => {
		await takeStock(tx, items);

		return tx.order.create({
			data,
			select: orderSelector.getByIdSelector(),
		});
	});
};

const updateStatus = async (
	where: Prisma.OrderWhereUniqueInput,
	status: OrderStatus,
): Promise<OrderRecord> => {
	return db.$transaction(async (tx) => {
		const current = await tx.order.findUniqueOrThrow({
			where,
			select: {
				status: true,
				items: { select: { bookId: true, quantity: true } },
			},
		});

		// Only succeeds if nobody else changed the status in the meantime
		const { count } = await tx.order.updateMany({
			where: { ...where, status: current.status },
			data: { status },
		});

		if (count === 0) {
			throw new HTTPException(409, { message: "Order changed, try again" });
		}

		if (status === "CANCELLED" && current.status !== "CANCELLED") {
			for (const { bookId, quantity } of current.items) {
				await tx.book.update({
					where: { id: bookId },
					data: { stock: { increment: quantity } },
				});
			}
		}

		if (status !== "CANCELLED" && current.status === "CANCELLED") {
			await takeStock(tx, current.items);
		}

		return tx.order.findUniqueOrThrow({
			where,
			select: orderSelector.getByIdSelector(),
		});
	});
};

export const orderRepository = {
	getAll,
	getById,
	create,
	updateStatus,
};
