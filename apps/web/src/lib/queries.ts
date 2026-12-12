import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from "@tanstack/react-query";

import {
	api,
	type BookListParams,
	type CustomerListParams,
	type OrderListParams,
} from "./api";

export const queryKeys = {
	books: {
		root: ["books"] as const,
		list: (params: BookListParams) => ["books", "list", params] as const,
		all: ["books", "all"] as const,
		detail: (id: string) => ["books", "detail", id] as const,
	},
	categories: {
		root: ["categories"] as const,
	},
	customers: {
		root: ["customers"] as const,
		list: (params: CustomerListParams) =>
			["customers", "list", params] as const,
		all: ["customers", "all"] as const,
		detail: (id: string) => ["customers", "detail", id] as const,
	},
	orders: {
		root: ["orders"] as const,
		list: (params: OrderListParams) => ["orders", "list", params] as const,
		detail: (id: string) => ["orders", "detail", id] as const,
	},
	summary: ["statistics", "summary"] as const,
};

export function useBooks(params: BookListParams) {
	return useQuery({
		queryKey: queryKeys.books.list(params),
		queryFn: () => api.books.list(params),
		placeholderData: keepPreviousData,
	});
}

export function useAllBooks() {
	return useQuery({
		queryKey: queryKeys.books.all,
		queryFn: () =>
			api.books.list({
				page: 1,
				pageSize: 100,
				sortBy: "title",
				sortOrder: "asc",
			}),
	});
}

export function useBook(id: string | undefined) {
	return useQuery({
		queryKey: queryKeys.books.detail(id ?? ""),
		queryFn: () => api.books.get(id as string),
		enabled: Boolean(id),
	});
}

export function useCategories() {
	return useQuery({
		queryKey: queryKeys.categories.root,
		queryFn: api.categories.list,
	});
}

export function useCustomers(params: CustomerListParams) {
	return useQuery({
		queryKey: queryKeys.customers.list(params),
		queryFn: () => api.customers.list(params),
		placeholderData: keepPreviousData,
	});
}

export function useAllCustomers() {
	return useQuery({
		queryKey: queryKeys.customers.all,
		queryFn: () =>
			api.customers.list({
				page: 1,
				pageSize: 100,
				sortBy: "firstName",
				sortOrder: "asc",
			}),
	});
}

export function useCustomer(id: string | undefined) {
	return useQuery({
		queryKey: queryKeys.customers.detail(id ?? ""),
		queryFn: () => api.customers.get(id as string),
		enabled: Boolean(id),
	});
}

export function useOrders(params: OrderListParams) {
	return useQuery({
		queryKey: queryKeys.orders.list(params),
		queryFn: () => api.orders.list(params),
		placeholderData: keepPreviousData,
	});
}

export function useOrder(id: string | undefined) {
	return useQuery({
		queryKey: queryKeys.orders.detail(id ?? ""),
		queryFn: () => api.orders.get(id as string),
		enabled: Boolean(id),
	});
}

export function useSummary() {
	return useQuery({
		queryKey: queryKeys.summary,
		queryFn: api.statistics.summary,
	});
}

export function useCreateBook() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: api.books.create,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["books"] });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useUpdateBook() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			input,
		}: {
			id: string;
			input: Parameters<typeof api.books.update>[1];
		}) => api.books.update(id, input),
		onSuccess: (book) => {
			queryClient.invalidateQueries({ queryKey: ["books"] });
			queryClient.invalidateQueries({
				queryKey: queryKeys.books.detail(book.id),
			});
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useDeleteBook() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => api.books.remove(id),
		onSuccess: () => {
			// Mark the deleted detail as stale without refetching it while the
			// detail page is still mounted. The list queries are refreshed below.
			queryClient.invalidateQueries({
				queryKey: ["books"],
				refetchType: "none",
			});
			queryClient.invalidateQueries({ queryKey: ["books", "list"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useCreateCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: api.categories.create,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["books"] });
		},
	});
}

export function useUpdateCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			input,
		}: {
			id: string;
			input: Parameters<typeof api.categories.update>[1];
		}) => api.categories.update(id, input),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["books"] });
		},
	});
}

export function useDeleteCategory() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => api.categories.remove(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categories"] });
			queryClient.invalidateQueries({ queryKey: ["books"] });
		},
	});
}

export function useCreateCustomer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: api.customers.create,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["customers"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useUpdateCustomer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			input,
		}: {
			id: string;
			input: Parameters<typeof api.customers.update>[1];
		}) => api.customers.update(id, input),
		onSuccess: (customer) => {
			queryClient.invalidateQueries({ queryKey: ["customers"] });
			queryClient.invalidateQueries({
				queryKey: queryKeys.customers.detail(customer.id),
			});
		},
	});
}

export function useDeleteCustomer() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (id: string) => api.customers.remove(id),
		onSuccess: () => {
			// Keep the mounted detail query from refetching a deleted customer.
			queryClient.invalidateQueries({
				queryKey: ["customers"],
				refetchType: "none",
			});
			queryClient.invalidateQueries({ queryKey: ["customers", "list"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.customers.all });
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useCreateOrder() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: api.orders.create,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: queryKeys.books.root });
			queryClient.invalidateQueries({ queryKey: ["orders"] });
			queryClient.invalidateQueries({ queryKey: ["customers"] });
			queryClient.invalidateQueries({ queryKey: queryKeys.summary });
		},
	});
}

export function useUpdateOrderStatus() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			id,
			status,
		}: {
			id: string;
			status: Parameters<typeof api.orders.updateStatus>[1]["status"];
		}) => api.orders.updateStatus(id, { status }),
		onSuccess: (order) => {
			queryClient.invalidateQueries({ queryKey: queryKeys.books.root });
			queryClient.invalidateQueries({ queryKey: ["orders"] });
			queryClient.invalidateQueries({
				queryKey: queryKeys.orders.detail(order.id),
			});
		},
	});
}
