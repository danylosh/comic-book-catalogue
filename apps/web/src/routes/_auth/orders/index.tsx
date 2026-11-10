import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@comic-book-catalogue/ui/components/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@comic-book-catalogue/ui/components/dropdown-menu";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@comic-book-catalogue/ui/components/table";
import {
	Tabs,
	TabsList,
	TabsTrigger,
} from "@comic-book-catalogue/ui/components/tabs";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
	Eye,
	MoreHorizontal,
	Plus,
	ReceiptText,
	RotateCcw,
	ShoppingCart,
} from "lucide-react";
import { useState } from "react";

import { EmptyState, ErrorState } from "@/components/empty-state";
import { FilterSelect } from "@/components/filter-select";
import { TableLoading } from "@/components/loading-states";
import { OrderFormDialog } from "@/components/order-form-dialog";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SearchInput } from "@/components/search-input";
import { OrderStatusBadge } from "@/components/status-badges";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { OrderStatus } from "@/lib/constants";
import { ORDER_STATUSES, PAGE_SIZE } from "@/lib/constants";
import {
	formatCurrency,
	formatDate,
	getErrorMessage,
	getInitials,
	pluralize,
} from "@/lib/format";
import { useOrders } from "@/lib/queries";

export const Route = createFileRoute("/_auth/orders/")({
	component: OrdersPage,
});

const sortOptions = [
	{ value: "orderDate:desc", label: "Newest first" },
	{ value: "orderDate:asc", label: "Oldest first" },
	{ value: "orderNumber:desc", label: "Order number ↓" },
	{ value: "orderNumber:asc", label: "Order number ↑" },
	{ value: "totalPrice:desc", label: "Total high to low" },
	{ value: "totalPrice:asc", label: "Total low to high" },
] as const;

const statusTabs: { value: "all" | OrderStatus; label: string }[] = [
	{ value: "all", label: "All orders" },
	...ORDER_STATUSES,
];

function OrdersPage() {
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState<"all" | OrderStatus>("all");
	const [sort, setSort] = useState("orderDate:desc");
	const [page, setPage] = useState(1);
	const [orderDialogOpen, setOrderDialogOpen] = useState(false);
	const navigate = useNavigate();

	const debouncedSearch = useDebouncedValue(search, 300);
	const [sortBy, sortOrder] = sort.split(":") as [
		"orderDate" | "orderNumber" | "totalPrice",
		"asc" | "desc",
	];

	const ordersQuery = useOrders({
		search: debouncedSearch.trim() || undefined,
		status: status === "all" ? undefined : status,
		sortBy,
		sortOrder,
		page,
		pageSize: PAGE_SIZE,
	});
	const orders = ordersQuery.data?.items ?? [];
	const total = ordersQuery.data?.total ?? 0;
	const hasFilters =
		search.trim() !== "" || status !== "all" || sort !== "orderDate:desc";

	const resetFilters = () => {
		setSearch("");
		setStatus("all");
		setSort("orderDate:desc");
		setPage(1);
	};

	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="Counter"
				title="Orders"
				description="Create orders, follow fulfilment and keep every customer updated."
				actions={
					<Button onClick={() => setOrderDialogOpen(true)}>
						<Plus className="size-3.5" />
						New order
					</Button>
				}
			/>

			<Card>
				<CardHeader>
					<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<CardTitle>Order book</CardTitle>
							<CardDescription>
								{ordersQuery.isLoading
									? "Loading orders…"
									: hasFilters
										? `${pluralize(total, "order")} ${total === 1 ? "matches" : "match"} your filters`
										: `${pluralize(total, "order")} recorded`}
							</CardDescription>
						</div>
						{hasFilters && (
							<Button variant="ghost" size="sm" onClick={resetFilters}>
								<RotateCcw className="size-3.5" />
								Reset filters
							</Button>
						)}
					</div>
				</CardHeader>

				<CardContent className="space-y-4">
					<Tabs
						value={status}
						onValueChange={(value) => {
							setStatus(value as "all" | OrderStatus);
							setPage(1);
						}}
						className="gap-0"
					>
						<div className="overflow-x-auto pb-1">
							<TabsList className="h-8 w-max min-w-full justify-start">
								{statusTabs.map((tab) => (
									<TabsTrigger key={tab.value} value={tab.value}>
										{tab.label}
									</TabsTrigger>
								))}
							</TabsList>
						</div>
					</Tabs>

					<div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
						<SearchInput
							value={search}
							onValueChange={(value) => {
								setSearch(value);
								setPage(1);
							}}
							placeholder="Search order number, customer or comic title…"
						/>
						<FilterSelect
							value={sort}
							onValueChange={(value) => {
								setSort(value);
								setPage(1);
							}}
							options={[...sortOptions]}
							aria-label="Sort orders"
						/>
					</div>

					{ordersQuery.isError ? (
						<ErrorState
							message={getErrorMessage(ordersQuery.error)}
							onRetry={() => ordersQuery.refetch()}
						/>
					) : ordersQuery.isLoading ? (
						<TableLoading columns={6} rows={7} />
					) : orders.length === 0 ? (
						<EmptyState
							icon={ReceiptText}
							title={hasFilters ? "No matching orders" : "No orders yet"}
							description={
								hasFilters
									? "Try another search or status filter."
									: "Create the first order and the counter can start moving."
							}
							action={
								hasFilters ? (
									<Button variant="outline" onClick={resetFilters}>
										<RotateCcw className="size-3.5" />
										Clear filters
									</Button>
								) : (
									<Button onClick={() => setOrderDialogOpen(true)}>
										<ShoppingCart className="size-3.5" />
										Create order
									</Button>
								)
							}
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Order</TableHead>
									<TableHead>Customer</TableHead>
									<TableHead className="hidden md:table-cell">Date</TableHead>
									<TableHead className="text-center">Items</TableHead>
									<TableHead className="text-right">Total</TableHead>
									<TableHead className="text-right">Status</TableHead>
									<TableHead className="w-10" />
								</TableRow>
							</TableHeader>
							<TableBody>
								{orders.map((order) => (
									<TableRow key={order.id}>
										<TableCell>
											<Link
												to="/orders/$orderId"
												params={{ orderId: order.id }}
												className="font-mono text-[11px] font-medium underline-offset-4 hover:underline"
											>
												#{String(order.orderNumber).padStart(4, "0")}
											</Link>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2.5">
												<span className="bg-muted flex size-7 shrink-0 items-center justify-center text-[9px] font-semibold">
													{getInitials(
														order.customer.firstName,
														order.customer.lastName,
													)}
												</span>
												<div className="min-w-0">
													<Link
														to="/customers/$customerId"
														params={{ customerId: order.customer.id }}
														className="block max-w-40 truncate text-xs font-medium underline-offset-4 hover:underline"
													>
														{order.customer.firstName} {order.customer.lastName}
													</Link>
													<p className="text-muted-foreground mt-0.5 max-w-40 truncate text-[10px]">
														{order.customer.email}
													</p>
												</div>
											</div>
										</TableCell>
										<TableCell className="text-muted-foreground hidden md:table-cell">
											{formatDate(order.orderDate)}
										</TableCell>
										<TableCell className="text-muted-foreground text-center font-mono text-[11px]">
											{order.items.reduce(
												(sum, item) => sum + item.quantity,
												0,
											)}
										</TableCell>
										<TableCell className="text-right font-medium tabular-nums">
											{formatCurrency(order.totalPrice)}
										</TableCell>
										<TableCell className="text-right">
											<OrderStatusBadge status={order.status} />
										</TableCell>
										<TableCell>
											<DropdownMenu>
												<DropdownMenuTrigger
													render={
														<Button
															variant="ghost"
															size="icon-sm"
															aria-label="Order actions"
														/>
													}
												>
													<MoreHorizontal className="size-4" />
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" className="bg-card">
													<DropdownMenuItem
														render={
															<Link
																to="/orders/$orderId"
																params={{ orderId: order.id }}
															/>
														}
													>
														<Eye className="size-3.5" />
														View details
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}

					{!ordersQuery.isLoading &&
						!ordersQuery.isError &&
						orders.length > 0 && (
							<Pagination
								page={page}
								pageSize={PAGE_SIZE}
								total={total}
								onPageChange={setPage}
							/>
						)}
				</CardContent>
			</Card>

			<OrderFormDialog
				open={orderDialogOpen}
				onOpenChange={setOrderDialogOpen}
				onCreated={(order) =>
					navigate({ to: "/orders/$orderId", params: { orderId: order.id } })
				}
			/>
		</div>
	);
}
