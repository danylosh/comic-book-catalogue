import type {
	BookCreateRequest,
	BookGetAllRequest,
	BookUpdateRequest,
} from "@comic-book-catalogue/types/book/request";
import type {
	BookCreateResponse,
	BookGetAllResponse,
	BookGetByIdResponse,
	BookRemoveResponse,
	BookUpdateResponse,
} from "@comic-book-catalogue/types/book/response";
import type {
	CategoryCreateRequest,
	CategoryUpdateRequest,
} from "@comic-book-catalogue/types/category/request";
import type {
	CategoryCreateResponse,
	CategoryGetAllResponse,
	CategoryRemoveResponse,
	CategoryUpdateResponse,
} from "@comic-book-catalogue/types/category/response";
import type {
	CustomerCreateRequest,
	CustomerGetAllRequest,
	CustomerUpdateRequest,
} from "@comic-book-catalogue/types/customer/request";
import type {
	CustomerCreateResponse,
	CustomerGetAllResponse,
	CustomerGetByIdResponse,
	CustomerRemoveResponse,
	CustomerUpdateResponse,
} from "@comic-book-catalogue/types/customer/response";
import type {
	OrderCreateRequest,
	OrderGetAllRequest,
	OrderUpdateStatusRequest,
} from "@comic-book-catalogue/types/order/request";
import type {
	OrderCreateResponse,
	OrderGetAllResponse,
	OrderGetByIdResponse,
	OrderUpdateStatusResponse,
} from "@comic-book-catalogue/types/order/response";
import type { StatisticsGetSummaryResponse } from "@comic-book-catalogue/types/statistics/response";

import { getServerUrl } from "./server-url";

const API_URL = `${getServerUrl()}/api`;

type QueryValue = string | number | boolean | Date | undefined | null;

function toQueryString(params?: Record<string, QueryValue>) {
	if (!params) {
		return "";
	}

	const searchParams = new URLSearchParams();

	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== null && value !== "") {
			searchParams.set(
				key,
				value instanceof Date ? value.toISOString() : String(value),
			);
		}
	}

	const query = searchParams.toString();
	return query ? `?${query}` : "";
}

export class ApiError extends Error {
	status: number;

	constructor(message: string, status: number) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	let response: Response;

	try {
		response = await fetch(`${API_URL}${path}`, {
			...init,
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
				...init?.headers,
			},
		});
	} catch {
		throw new ApiError(
			"Cannot reach the API server. Please check that it is running.",
			0,
		);
	}

	const body = await response.text();
	let payload: unknown = null;

	if (body) {
		try {
			payload = JSON.parse(body);
		} catch {
			payload = body;
		}
	}

	if (!response.ok) {
		const message =
			payload &&
			typeof payload === "object" &&
			"message" in payload &&
			typeof payload.message === "string"
				? payload.message
				: typeof payload === "string" && payload.length < 200
					? payload
					: `Request failed with status ${response.status}`;

		throw new ApiError(message, response.status);
	}

	return payload as T;
}

export type BookListParams = Partial<BookGetAllRequest>;
export type CustomerListParams = Partial<CustomerGetAllRequest>;
export type OrderListParams = Partial<OrderGetAllRequest>;

export const api = {
	books: {
		list: (params?: BookListParams) =>
			request<BookGetAllResponse>(`/books${toQueryString(params)}`),
		get: (id: string) => request<BookGetByIdResponse>(`/books/${id}`),
		create: (input: BookCreateRequest) =>
			request<BookCreateResponse>("/books", {
				method: "POST",
				body: JSON.stringify(input),
			}),
		update: (id: string, input: BookUpdateRequest) =>
			request<BookUpdateResponse>(`/books/${id}`, {
				method: "PATCH",
				body: JSON.stringify(input),
			}),
		remove: (id: string) =>
			request<BookRemoveResponse>(`/books/${id}`, { method: "DELETE" }),
	},
	categories: {
		list: () => request<CategoryGetAllResponse>("/categories"),
		create: (input: CategoryCreateRequest) =>
			request<CategoryCreateResponse>("/categories", {
				method: "POST",
				body: JSON.stringify(input),
			}),
		update: (id: string, input: CategoryUpdateRequest) =>
			request<CategoryUpdateResponse>(`/categories/${id}`, {
				method: "PATCH",
				body: JSON.stringify(input),
			}),
		remove: (id: string) =>
			request<CategoryRemoveResponse>(`/categories/${id}`, {
				method: "DELETE",
			}),
	},
	customers: {
		list: (params?: CustomerListParams) =>
			request<CustomerGetAllResponse>(`/customers${toQueryString(params)}`),
		get: (id: string) => request<CustomerGetByIdResponse>(`/customers/${id}`),
		create: (input: CustomerCreateRequest) =>
			request<CustomerCreateResponse>("/customers", {
				method: "POST",
				body: JSON.stringify(input),
			}),
		update: (id: string, input: CustomerUpdateRequest) =>
			request<CustomerUpdateResponse>(`/customers/${id}`, {
				method: "PATCH",
				body: JSON.stringify(input),
			}),
		remove: (id: string) =>
			request<CustomerRemoveResponse>(`/customers/${id}`, { method: "DELETE" }),
	},
	orders: {
		list: (params?: OrderListParams) =>
			request<OrderGetAllResponse>(`/orders${toQueryString(params)}`),
		get: (id: string) => request<OrderGetByIdResponse>(`/orders/${id}`),
		create: (input: OrderCreateRequest) =>
			request<OrderCreateResponse>("/orders", {
				method: "POST",
				body: JSON.stringify(input),
			}),
		updateStatus: (id: string, input: OrderUpdateStatusRequest) =>
			request<OrderUpdateStatusResponse>(`/orders/${id}/status`, {
				method: "PATCH",
				body: JSON.stringify(input),
			}),
	},
	statistics: {
		summary: () => request<StatisticsGetSummaryResponse>("/statistics/summary"),
	},
};
