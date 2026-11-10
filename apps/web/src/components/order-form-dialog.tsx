import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@comic-book-catalogue/ui/components/dialog";
import { Input } from "@comic-book-catalogue/ui/components/input";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { Loader2, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { BookCover } from "@/components/book-cover";
import { FilterSelect } from "@/components/filter-select";
import { FormField } from "@/components/form-field";
import type { Order } from "@/lib/constants";
import { formatCurrency, getErrorMessage } from "@/lib/format";
import { useAllBooks, useAllCustomers, useCreateOrder } from "@/lib/queries";

type LineItem = {
	key: string;
	bookId: string;
	quantity: number;
};

const createLineItem = (): LineItem => ({
	key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
	bookId: "",
	quantity: 1,
});

type OrderFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	defaultCustomerId?: string;
	onCreated?: (order: Order) => void;
};

export function OrderFormDialog({
	open,
	onOpenChange,
	defaultCustomerId,
	onCreated,
}: OrderFormDialogProps) {
	const [customerId, setCustomerId] = useState(defaultCustomerId ?? "");
	const [items, setItems] = useState<LineItem[]>([createLineItem()]);
	const [formError, setFormError] = useState<string | null>(null);

	const customersQuery = useAllCustomers();
	const booksQuery = useAllBooks();
	const createOrder = useCreateOrder();

	const customers = customersQuery.data?.items ?? [];
	const books = booksQuery.data?.items ?? [];
	const booksById = useMemo(
		() => new Map(books.map((book) => [book.id, book])),
		[books],
	);

	useEffect(() => {
		if (open) {
			setCustomerId(defaultCustomerId ?? "");
			setItems([createLineItem()]);
			setFormError(null);
		}
	}, [open, defaultCustomerId]);

	const total = useMemo(
		() =>
			items.reduce((sum, item) => {
				const book = booksById.get(item.bookId);
				return book ? sum + book.price * item.quantity : sum;
			}, 0),
		[items, booksById],
	);

	const updateItem = (key: string, updates: Partial<LineItem>) => {
		setItems((current) =>
			current.map((item) => {
				if (item.key !== key) {
					return item;
				}

				if (updates.bookId !== undefined) {
					return { ...item, bookId: updates.bookId, quantity: 1 };
				}

				return { ...item, ...updates };
			}),
		);
		setFormError(null);
	};

	const addItem = () => {
		setItems((current) => [...current, createLineItem()]);
		setFormError(null);
	};

	const removeItem = (key: string) => {
		setItems((current) =>
			current.length === 1
				? [createLineItem()]
				: current.filter((item) => item.key !== key),
		);
		setFormError(null);
	};

	const handleSubmit = () => {
		if (!customerId) {
			setFormError("Choose a customer for this order.");
			return;
		}

		const preparedItems = items.filter((item) => item.bookId);

		if (preparedItems.length === 0) {
			setFormError("Add at least one comic book to the order.");
			return;
		}

		const bookIds = preparedItems.map((item) => item.bookId);
		if (new Set(bookIds).size !== bookIds.length) {
			setFormError(
				"Each comic book can only appear once. Combine the quantities instead.",
			);
			return;
		}

		for (const item of preparedItems) {
			const book = booksById.get(item.bookId);
			if (!book) {
				setFormError("One of the selected comic books is no longer available.");
				return;
			}
			if (!Number.isInteger(item.quantity) || item.quantity < 1) {
				setFormError("Every quantity must be a whole number of at least 1.");
				return;
			}
			if (item.quantity > book.stock) {
				setFormError(
					`Only ${book.stock} copies of "${book.title}" are in stock.`,
				);
				return;
			}
		}

		createOrder.mutate(
			{
				customerId,
				items: preparedItems.map((item) => ({
					bookId: item.bookId,
					quantity: item.quantity,
				})),
			},
			{
				onSuccess: (order) => {
					toast.success(`Order #${order.orderNumber} created.`);
					onOpenChange(false);
					onCreated?.(order);
				},
				onError: (error) => toast.error(getErrorMessage(error)),
			},
		);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>Create order</DialogTitle>
					<DialogDescription>
						Pick a customer and add one or more comic books. The total is
						calculated from current catalogue prices.
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-4">
					<FormField label="Customer" htmlFor="order-customer">
						<FilterSelect
							id="order-customer"
							value={customerId}
							onValueChange={(value) => {
								setCustomerId(value);
								setFormError(null);
							}}
							options={customers.map((customer) => ({
								value: customer.id,
								label: `${customer.firstName} ${customer.lastName} · ${customer.membership.toLowerCase()}`,
							}))}
							placeholder={
								customersQuery.isLoading
									? "Loading customers…"
									: "Choose a customer"
							}
							disabled={customersQuery.isLoading || customers.length === 0}
						/>
					</FormField>

					<div className="space-y-2">
						<div className="flex items-center justify-between">
							<p className="text-xs font-medium">Comic books</p>
							<Button
								variant="outline"
								size="sm"
								onClick={addItem}
								disabled={books.length === 0}
							>
								<Plus className="size-3.5" />
								Add book
							</Button>
						</div>

						<div className="space-y-2">
							{items.map((item, index) => {
								const book = booksById.get(item.bookId);
								const options = books
									.filter(
										(candidate) =>
											candidate.stock > 0 &&
											(candidate.id === item.bookId ||
												!items.some(
													(other) =>
														other.key !== item.key &&
														other.bookId === candidate.id,
												)),
									)
									.map((candidate) => ({
										value: candidate.id,
										label: `${candidate.title} · ${formatCurrency(candidate.price)} · ${candidate.stock} in stock`,
									}));

								return (
									<div
										key={item.key}
										className="border-border bg-muted/20 border p-2.5"
									>
										<div className="grid grid-cols-[1fr_auto] gap-2">
											<div className="flex min-w-0 items-center gap-2.5">
												{book ? (
													<BookCover title={book.title} className="w-7" />
												) : (
													<span className="bg-muted text-muted-foreground flex size-7 items-center justify-center">
														<ShoppingBag className="size-3.5" />
													</span>
												)}
												<div className="min-w-0 flex-1">
													<FilterSelect
														value={item.bookId}
														onValueChange={(value) =>
															updateItem(item.key, { bookId: value })
														}
														options={options}
														placeholder={`Select comic book ${index + 1}…`}
														disabled={
															booksQuery.isLoading || options.length === 0
														}
														aria-label={`Comic book ${index + 1}`}
													/>
													{book && (
														<p className="text-muted-foreground mt-1 truncate text-[10px]">
															{book.author} · {book.publisher} · {book.stock} in
															stock
														</p>
													)}
												</div>
											</div>

											<div className="flex items-center gap-1.5">
												<Input
													type="number"
													min={1}
													max={book?.stock ?? 99}
													step={1}
													value={item.quantity}
													onChange={(event) =>
														updateItem(item.key, {
															quantity:
																Number.parseInt(event.target.value, 10) || 0,
														})
													}
													className="h-8 w-16 text-center tabular-nums"
													aria-label={`Quantity for comic book ${index + 1}`}
												/>
												<Button
													variant="ghost"
													size="icon-sm"
													onClick={() => removeItem(item.key)}
													aria-label={`Remove comic book ${index + 1}`}
												>
													<Trash2 className="size-3.5" />
												</Button>
											</div>
										</div>

										{book && (
											<div className="border-border/70 text-muted-foreground mt-2 flex items-center justify-between border-t pt-1.5 text-[10px]">
												<span>
													{formatCurrency(book.price)} × {item.quantity || 0}
												</span>
												<span className="text-foreground font-medium tabular-nums">
													{formatCurrency(book.price * (item.quantity || 0))}
												</span>
											</div>
										)}
									</div>
								);
							})}
						</div>
					</div>

					<div
						className={cn(
							"border-border bg-muted/30 flex items-end justify-between border px-3 py-2.5",
						)}
					>
						<div>
							<p className="text-muted-foreground font-mono text-[9px] tracking-[0.16em] uppercase">
								Order total
							</p>
							<p className="text-muted-foreground mt-0.5 text-xs">
								{items.filter((item) => item.bookId).length} line item
								{items.filter((item) => item.bookId).length === 1 ? "" : "s"}
							</p>
						</div>
						<p className="text-xl font-semibold tabular-nums">
							{formatCurrency(total)}
						</p>
					</div>

					{formError && (
						<p className="border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
							{formError}
						</p>
					)}
					{customers.length === 0 && !customersQuery.isLoading && (
						<p className="text-muted-foreground text-xs">
							Add a customer before creating an order.
						</p>
					)}
					{books.length === 0 && !booksQuery.isLoading && (
						<p className="text-muted-foreground text-xs">
							Add comic books to the catalogue before creating an order.
						</p>
					)}
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={createOrder.isPending}
					>
						Cancel
					</Button>
					<Button
						onClick={handleSubmit}
						disabled={
							createOrder.isPending ||
							customers.length === 0 ||
							books.length === 0
						}
					>
						{createOrder.isPending && (
							<Loader2 className="size-3.5 animate-spin" />
						)}
						Create order
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
