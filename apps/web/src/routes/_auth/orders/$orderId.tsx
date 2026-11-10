import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@comic-book-catalogue/ui/components/card";
import { Separator } from "@comic-book-catalogue/ui/components/separator";
import { Skeleton } from "@comic-book-catalogue/ui/components/skeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@comic-book-catalogue/ui/components/table";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	BookOpenText,
	CalendarDays,
	Hash,
	Mail,
	PackageCheck,
	RefreshCw,
	ShoppingBag,
	UserRound,
} from "lucide-react";

import { BookCover } from "@/components/book-cover";
import { ErrorState } from "@/components/empty-state";
import { OrderStatusControl } from "@/components/order-status-control";
import { PageHeader } from "@/components/page-header";
import { OrderStatusBadge } from "@/components/status-badges";
import {
	formatCurrency,
	formatDateTime,
	getErrorMessage,
	getInitials,
} from "@/lib/format";
import { useOrder } from "@/lib/queries";

export const Route = createFileRoute("/_auth/orders/$orderId")({
	component: OrderDetailPage,
});

function OrderDetailPage() {
	const { orderId } = Route.useParams();
	const orderQuery = useOrder(orderId);
	const order = orderQuery.data;

	if (orderQuery.isLoading) {
		return (
			<div className="space-y-6">
				<Skeleton className="h-4 w-32" />
				<Skeleton className="h-10 w-72" />
				<div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
					<Skeleton className="h-80 w-full" />
					<Skeleton className="h-64 w-full" />
				</div>
			</div>
		);
	}

	if (orderQuery.isError || !order) {
		return (
			<div className="space-y-6">
				<Button
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={<Link to="/orders" />}
				>
					<ArrowLeft className="size-3.5" />
					Back to orders
				</Button>
				<ErrorState
					title="Order not found"
					message={getErrorMessage(orderQuery.error)}
					onRetry={() => orderQuery.refetch()}
				/>
			</div>
		);
	}

	const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

	return (
		<div className="space-y-5">
			<div className="text-muted-foreground flex items-center gap-2 text-xs">
				<Link
					to="/orders"
					className="hover:text-foreground underline-offset-4 hover:underline"
				>
					Orders
				</Link>
				<span>/</span>
				<span className="text-foreground font-mono">
					#{String(order.orderNumber).padStart(4, "0")}
				</span>
			</div>

			<PageHeader
				eyebrow="Order details"
				title={`Order #${String(order.orderNumber).padStart(4, "0")}`}
				description={`Placed ${formatDateTime(order.orderDate)} · ${itemCount} comic book${itemCount === 1 ? "" : "s"}`}
				actions={
					<OrderStatusBadge
						status={order.status}
						className="h-7 px-3 text-xs"
					/>
				}
			/>

			<div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
				<div className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Order items</CardTitle>
							<CardDescription>
								Pricing is locked to the catalogue price at order time.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Comic book</TableHead>
										<TableHead className="text-right">Qty</TableHead>
										<TableHead className="hidden text-right sm:table-cell">
											Unit
										</TableHead>
										<TableHead className="text-right">Subtotal</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{order.items.map((item) => (
										<TableRow key={item.id}>
											<TableCell>
												<div className="flex items-center gap-2.5">
													<BookCover title={item.book.title} className="w-8" />
													<div className="min-w-0">
														<Link
															to="/catalogue/$bookId"
															params={{ bookId: item.book.id }}
															className="line-clamp-1 max-w-[22rem] text-xs font-medium underline-offset-4 hover:underline"
														>
															{item.book.title}
														</Link>
														<p className="text-muted-foreground mt-0.5 text-[10px]">
															{item.book.author}
														</p>
													</div>
												</div>
											</TableCell>
											<TableCell className="text-right font-mono text-[11px] tabular-nums">
												×{item.quantity}
											</TableCell>
											<TableCell className="hidden text-right font-mono text-[11px] tabular-nums sm:table-cell">
												{formatCurrency(item.unitPrice)}
											</TableCell>
											<TableCell className="text-right font-medium tabular-nums">
												{formatCurrency(item.subtotal)}
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>

							<div className="mt-4 flex justify-end">
								<div className="border-border w-full max-w-xs space-y-2 border-t pt-3 text-xs">
									<div className="text-muted-foreground flex items-center justify-between">
										<span>Items</span>
										<span className="tabular-nums">{itemCount}</span>
									</div>
									<Separator />
									<div className="flex items-center justify-between">
										<span className="font-medium">Order total</span>
										<span className="text-lg font-semibold tabular-nums">
											{formatCurrency(order.totalPrice)}
										</span>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<RefreshCw className="text-muted-foreground size-3.5" />
								Update status
							</CardTitle>
							<CardDescription>
								Move the order through fulfilment. The customer sees the current
								state immediately.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<OrderStatusControl order={order} />
							<p className="text-muted-foreground mt-3 text-[10px]">
								Current status:{" "}
								<span className="text-foreground font-medium">
									{order.status}
								</span>
								. Completed and cancelled orders remain in the history.
							</p>
						</CardContent>
					</Card>
				</div>

				<div className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle>Customer</CardTitle>
							<CardDescription>
								The collector receiving this order.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-3">
							<Link
								to="/customers/$customerId"
								params={{ customerId: order.customer.id }}
								className="border-border bg-muted/20 hover:bg-muted/50 flex items-center gap-3 border p-2.5 transition-colors"
							>
								<span className="bg-foreground text-background flex size-9 shrink-0 items-center justify-center text-[11px] font-semibold">
									{getInitials(
										order.customer.firstName,
										order.customer.lastName,
									)}
								</span>
								<div className="min-w-0">
									<p className="truncate text-xs font-medium">
										{order.customer.firstName} {order.customer.lastName}
									</p>
									<p className="text-muted-foreground mt-0.5 flex items-center gap-1 truncate text-[10px]">
										<Mail className="size-2.5" />
										{order.customer.email}
									</p>
								</div>
							</Link>
							<Button
								variant="outline"
								className="w-full"
								nativeButton={false}
								render={
									<Link
										to="/customers/$customerId"
										params={{ customerId: order.customer.id }}
									/>
								}
							>
								<UserRound className="size-3.5" />
								View customer
							</Button>
						</CardContent>
					</Card>

					<Card>
						<CardHeader>
							<CardTitle>Order information</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3 text-xs">
							<div className="flex items-center gap-2">
								<Hash className="text-muted-foreground size-3.5" />
								<span className="text-muted-foreground">Order number</span>
								<span className="ml-auto font-mono">
									#{String(order.orderNumber).padStart(4, "0")}
								</span>
							</div>
							<div className="flex items-center gap-2">
								<CalendarDays className="text-muted-foreground size-3.5" />
								<span className="text-muted-foreground">Placed</span>
								<span className="ml-auto">
									{formatDateTime(order.orderDate)}
								</span>
							</div>
							<div className="flex items-center gap-2">
								<ShoppingBag className="text-muted-foreground size-3.5" />
								<span className="text-muted-foreground">Line items</span>
								<span className="ml-auto">{order.items.length}</span>
							</div>
							<div className="flex items-center gap-2">
								<BookOpenText className="text-muted-foreground size-3.5" />
								<span className="text-muted-foreground">Copies</span>
								<span className="ml-auto">{itemCount}</span>
							</div>
							<div className="flex items-center gap-2">
								<PackageCheck className="text-muted-foreground size-3.5" />
								<span className="text-muted-foreground">Status</span>
								<span className="ml-auto">
									<OrderStatusBadge status={order.status} />
								</span>
							</div>
							<Separator />
							<p className="text-muted-foreground text-[10px]">
								Created {formatDateTime(order.createdAt)}
								<br />
								Last updated {formatDateTime(order.updatedAt)}
							</p>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
