import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@comic-book-catalogue/ui/components/card";
import { Skeleton } from "@comic-book-catalogue/ui/components/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@comic-book-catalogue/ui/components/table";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowLeft,
	CalendarDays,
	Mail,
	Pencil,
	Phone,
	Plus,
	ReceiptText,
	ShoppingBag,
	Trash2,
	UserRound,
	Wallet,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CustomerFormDialog } from "@/components/customer-form-dialog";
import { EmptyState, ErrorState } from "@/components/empty-state";
import { OrderFormDialog } from "@/components/order-form-dialog";
import { PageHeader } from "@/components/page-header";
import { MembershipBadge, OrderStatusBadge } from "@/components/status-badges";
import {
	formatCurrency,
	formatDate,
	formatDateTime,
	getErrorMessage,
	getInitials,
} from "@/lib/format";
import { useCustomer, useDeleteCustomer, useOrders } from "@/lib/queries";

export const Route = createFileRoute("/_auth/customers/$customerId")({
	component: CustomerDetailPage,
});

const ORDER_SKELETON_KEYS = [
	"order-1",
	"order-2",
	"order-3",
	"order-4",
] as const;

function CustomerDetailPage() {
	const { customerId } = Route.useParams();
	const customerQuery = useCustomer(customerId);
	const ordersQuery = useOrders({
		customerId,
		page: 1,
		pageSize: 100,
		sortBy: "orderDate",
		sortOrder: "desc",
	});
	const deleteCustomer = useDeleteCustomer();
	const navigate = useNavigate();
	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);
	const [orderOpen, setOrderOpen] = useState(false);

	const customer = customerQuery.data;
	const orders = ordersQuery.data?.items ?? [];
	const lifetimeValue = orders.reduce(
		(sum, order) => sum + order.totalPrice,
		0,
	);
	const hasOrders = (customer?.orderCount ?? 0) > 0;

	const handleDelete = () => {
		if (!customer) {
			return;
		}

		deleteCustomer.mutate(customer.id, {
			onSuccess: () => {
				toast.success("Customer removed from the clientele.");
				setDeleteOpen(false);
				navigate({ to: "/customers" });
			},
			onError: (error) =>
				toast.error(
					`${getErrorMessage(error)} Customers with existing orders cannot be removed.`,
				),
		});
	};

	if (customerQuery.isLoading) {
		return (
			<div className="space-y-6">
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-10 w-64" />
				<div className="grid gap-4 lg:grid-cols-[320px_1fr]">
					<Skeleton className="h-96 w-full" />
					<Skeleton className="h-72 w-full" />
				</div>
			</div>
		);
	}

	if (customerQuery.isError || !customer) {
		return (
			<div className="space-y-6">
				<Button
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={<Link to="/customers" />}
				>
					<ArrowLeft className="size-3.5" />
					Back to customers
				</Button>
				<ErrorState
					title="Customer not found"
					message={getErrorMessage(customerQuery.error)}
					onRetry={() => customerQuery.refetch()}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<div className="text-muted-foreground flex items-center gap-2 text-xs">
				<Link
					to="/customers"
					className="hover:text-foreground underline-offset-4 hover:underline"
				>
					Customers
				</Link>
				<span>/</span>
				<span className="text-foreground">
					{customer.firstName} {customer.lastName}
				</span>
			</div>

			<PageHeader
				eyebrow="Customer profile"
				title={`${customer.firstName} ${customer.lastName}`}
				description={`${customer.email} · ${customer.phoneNumber}`}
				actions={
					<>
						<Button variant="outline" onClick={() => setEditOpen(true)}>
							<Pencil className="size-3.5" />
							Edit
						</Button>
						<Button onClick={() => setOrderOpen(true)}>
							<Plus className="size-3.5" />
							Create order
						</Button>
						<Button
							variant="destructive"
							onClick={() => setDeleteOpen(true)}
							disabled={hasOrders}
							title={
								hasOrders
									? "Customers with existing orders cannot be removed"
									: "Remove customer"
							}
						>
							<Trash2 className="size-3.5" />
							Remove
						</Button>
					</>
				}
			/>

			<div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
				<div className="space-y-4">
					<Card>
						<CardContent className="space-y-4">
							<div className="flex items-center gap-3">
								<span className="bg-foreground text-background flex size-14 shrink-0 items-center justify-center text-lg font-semibold">
									{getInitials(customer.firstName, customer.lastName)}
								</span>
								<div className="min-w-0">
									<p className="truncate text-sm font-medium">
										{customer.firstName} {customer.lastName}
									</p>
									<div className="mt-1">
										<MembershipBadge membership={customer.membership} />
									</div>
								</div>
							</div>

							<div className="border-border space-y-2.5 border-t pt-3 text-xs">
								<div className="flex items-center gap-2">
									<Mail className="text-muted-foreground size-3.5 shrink-0" />
									<span className="truncate">{customer.email}</span>
								</div>
								<div className="flex items-center gap-2">
									<Phone className="text-muted-foreground size-3.5 shrink-0" />
									<span>{customer.phoneNumber}</span>
								</div>
								<div className="flex items-center gap-2">
									<CalendarDays className="text-muted-foreground size-3.5 shrink-0" />
									<span>Joined {formatDate(customer.createdAt)}</span>
								</div>
								<div className="flex items-center gap-2">
									<UserRound className="text-muted-foreground size-3.5 shrink-0" />
									<span className="text-muted-foreground font-mono text-[10px]">
										ID {customer.id.slice(0, 8).toUpperCase()}
									</span>
								</div>
							</div>

							{hasOrders && (
								<p className="text-muted-foreground border border-dashed border-amber-500/30 bg-amber-500/5 px-2.5 py-2 text-[10px] leading-relaxed">
									This customer has {customer.orderCount} order
									{customer.orderCount === 1 ? "" : "s"} and cannot be removed
									while order history exists.
								</p>
							)}
						</CardContent>
					</Card>

					<div className="grid grid-cols-2 gap-3">
						<div className="border-border bg-card border p-3">
							<div className="flex items-center justify-between">
								<p className="text-muted-foreground font-mono text-[9px] tracking-[0.14em] uppercase">
									Orders
								</p>
								<ReceiptText className="text-muted-foreground size-3.5" />
							</div>
							<p className="mt-3 text-xl font-semibold tabular-nums">
								{customer.orderCount}
							</p>
						</div>
						<div className="border-border bg-card border p-3">
							<div className="flex items-center justify-between">
								<p className="text-muted-foreground font-mono text-[9px] tracking-[0.14em] uppercase">
									Lifetime
								</p>
								<Wallet className="text-muted-foreground size-3.5" />
							</div>
							<p className="mt-3 text-xl font-semibold tabular-nums">
								{formatCurrency(lifetimeValue)}
							</p>
						</div>
					</div>
				</div>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between">
						<div>
							<CardTitle>Order history</CardTitle>
							<CardDescription>
								Every order placed by this collector.
							</CardDescription>
						</div>
						<Button
							size="sm"
							variant="outline"
							onClick={() => setOrderOpen(true)}
						>
							<ShoppingBag className="size-3.5" />
							New order
						</Button>
					</CardHeader>
					<CardContent>
						{ordersQuery.isLoading ? (
							<div className="space-y-2">
								{ORDER_SKELETON_KEYS.map((key) => (
									<Skeleton key={key} className="h-12 w-full" />
								))}
							</div>
						) : ordersQuery.isError ? (
							<ErrorState
								message={getErrorMessage(ordersQuery.error)}
								onRetry={() => ordersQuery.refetch()}
							/>
						) : orders.length === 0 ? (
							<EmptyState
								icon={ReceiptText}
								title="No orders yet"
								description="Create the first order for this customer."
								action={
									<Button size="sm" onClick={() => setOrderOpen(true)}>
										<Plus className="size-3.5" />
										Create order
									</Button>
								}
							/>
						) : (
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Order</TableHead>
										<TableHead className="hidden sm:table-cell">Date</TableHead>
										<TableHead>Status</TableHead>
										<TableHead className="text-right">Items</TableHead>
										<TableHead className="text-right">Total</TableHead>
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
											<TableCell className="text-muted-foreground hidden sm:table-cell">
												{formatDateTime(order.orderDate)}
											</TableCell>
											<TableCell>
												<OrderStatusBadge status={order.status} />
											</TableCell>
											<TableCell className="text-muted-foreground text-right font-mono text-[11px]">
												{order.items.reduce(
													(sum, item) => sum + item.quantity,
													0,
												)}
											</TableCell>
											<TableCell className="text-right font-medium tabular-nums">
												{formatCurrency(order.totalPrice)}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						)}
					</CardContent>
				</Card>
			</div>

			<CustomerFormDialog
				open={editOpen}
				onOpenChange={setEditOpen}
				customer={customer}
			/>

			<OrderFormDialog
				open={orderOpen}
				onOpenChange={setOrderOpen}
				defaultCustomerId={customer.id}
				onCreated={(order) =>
					navigate({ to: "/orders/$orderId", params: { orderId: order.id } })
				}
			/>

			<ConfirmDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title="Remove customer"
				description={`Remove "${customer.firstName} ${customer.lastName}" from the clientele? This cannot be undone.`}
				confirmLabel="Remove customer"
				isPending={deleteCustomer.isPending}
				onConfirm={handleDelete}
			/>
		</div>
	);
}
