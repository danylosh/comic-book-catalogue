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
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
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
import { createFileRoute, Link } from "@tanstack/react-router";
import {
	Eye,
	MoreHorizontal,
	Pencil,
	Plus,
	RotateCcw,
	Trash2,
	Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { CustomerFormDialog } from "@/components/customer-form-dialog";
import { EmptyState, ErrorState } from "@/components/empty-state";
import { FilterSelect } from "@/components/filter-select";
import { TableLoading } from "@/components/loading-states";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SearchInput } from "@/components/search-input";
import { MembershipBadge } from "@/components/status-badges";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Customer, Membership } from "@/lib/constants";
import { MEMBERSHIPS, PAGE_SIZE } from "@/lib/constants";
import {
	formatDate,
	getErrorMessage,
	getInitials,
	pluralize,
} from "@/lib/format";
import { useCustomers, useDeleteCustomer } from "@/lib/queries";

export const Route = createFileRoute("/_auth/customers/")({
	component: CustomersPage,
});

const sortOptions = [
	{ value: "createdAt:desc", label: "Recently added" },
	{ value: "firstName:asc", label: "First name A–Z" },
	{ value: "lastName:asc", label: "Last name A–Z" },
	{ value: "email:asc", label: "Email A–Z" },
] as const;

function CustomersPage() {
	const [search, setSearch] = useState("");
	const [membership, setMembership] = useState("all");
	const [sort, setSort] = useState("createdAt:desc");
	const [page, setPage] = useState(1);
	const [formOpen, setFormOpen] = useState(false);
	const [customerToEdit, setCustomerToEdit] = useState<Customer | undefined>();
	const [customerToDelete, setCustomerToDelete] = useState<
		Customer | undefined
	>();

	const debouncedSearch = useDebouncedValue(search, 300);
	const [sortBy, sortOrder] = sort.split(":") as [
		"createdAt" | "firstName" | "lastName" | "email",
		"asc" | "desc",
	];

	const customersQuery = useCustomers({
		search: debouncedSearch.trim() || undefined,
		membership: membership === "all" ? undefined : (membership as Membership),
		sortBy,
		sortOrder,
		page,
		pageSize: PAGE_SIZE,
	});
	const deleteCustomer = useDeleteCustomer();
	const customers = customersQuery.data?.items ?? [];
	const total = customersQuery.data?.total ?? 0;

	const hasFilters =
		search.trim() !== "" || membership !== "all" || sort !== "createdAt:desc";

	const resetFilters = () => {
		setSearch("");
		setMembership("all");
		setSort("createdAt:desc");
		setPage(1);
	};

	const handleDelete = () => {
		if (!customerToDelete) {
			return;
		}

		deleteCustomer.mutate(customerToDelete.id, {
			onSuccess: () => {
				toast.success("Customer removed from the clientele.");
				setCustomerToDelete(undefined);
			},
			onError: (error) =>
				toast.error(
					`${getErrorMessage(error)} Customers with existing orders cannot be removed.`,
				),
		});
	};

	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="Clientele"
				title="Customers"
				description="Keep collector details, memberships and order history in one place."
				actions={
					<Button onClick={() => setFormOpen(true)}>
						<Plus className="size-3.5" />
						Add customer
					</Button>
				}
			/>

			<Card>
				<CardHeader>
					<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<CardTitle>Customer directory</CardTitle>
							<CardDescription>
								{customersQuery.isLoading
									? "Loading the clientele…"
									: hasFilters
										? `${pluralize(total, "customer")} ${total === 1 ? "matches" : "match"} your filters`
										: `${pluralize(total, "customer")} in the clientele`}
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
					<div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)_minmax(0,1fr)]">
						<SearchInput
							value={search}
							onValueChange={(value) => {
								setSearch(value);
								setPage(1);
							}}
							placeholder="Search name or email…"
						/>
						<FilterSelect
							value={membership}
							onValueChange={(value) => {
								setMembership(value);
								setPage(1);
							}}
							options={[
								{ value: "all", label: "All memberships" },
								...MEMBERSHIPS.map((item) => ({
									value: item.value,
									label: item.label,
								})),
							]}
							aria-label="Filter by membership"
						/>
						<FilterSelect
							value={sort}
							onValueChange={(value) => {
								setSort(value);
								setPage(1);
							}}
							options={[...sortOptions]}
							aria-label="Sort customers"
						/>
					</div>

					{customersQuery.isError ? (
						<ErrorState
							message={getErrorMessage(customersQuery.error)}
							onRetry={() => customersQuery.refetch()}
						/>
					) : customersQuery.isLoading ? (
						<TableLoading columns={5} rows={7} />
					) : customers.length === 0 ? (
						<EmptyState
							icon={Users}
							title={hasFilters ? "No matching customers" : "No customers yet"}
							description={
								hasFilters
									? "Try a different search or membership filter."
									: "Add the first collector to start building the clientele."
							}
							action={
								hasFilters ? (
									<Button variant="outline" onClick={resetFilters}>
										<RotateCcw className="size-3.5" />
										Clear filters
									</Button>
								) : (
									<Button onClick={() => setFormOpen(true)}>
										<Plus className="size-3.5" />
										Add customer
									</Button>
								)
							}
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Customer</TableHead>
									<TableHead className="hidden md:table-cell">Phone</TableHead>
									<TableHead>Membership</TableHead>
									<TableHead className="text-center">Orders</TableHead>
									<TableHead className="hidden lg:table-cell">Joined</TableHead>
									<TableHead className="w-10" />
								</TableRow>
							</TableHeader>
							<TableBody>
								{customers.map((customer) => (
									<TableRow key={customer.id}>
										<TableCell>
											<div className="flex items-center gap-2.5">
												<span className="bg-foreground text-background flex size-8 shrink-0 items-center justify-center text-[10px] font-semibold">
													{getInitials(customer.firstName, customer.lastName)}
												</span>
												<div className="min-w-0">
													<Link
														to="/customers/$customerId"
														params={{ customerId: customer.id }}
														className="text-xs font-medium underline-offset-4 hover:underline"
													>
														{customer.firstName} {customer.lastName}
													</Link>
													<p className="text-muted-foreground mt-0.5 max-w-52 truncate text-[10px]">
														{customer.email}
													</p>
												</div>
											</div>
										</TableCell>
										<TableCell className="text-muted-foreground hidden font-mono text-[11px] md:table-cell">
											{customer.phoneNumber}
										</TableCell>
										<TableCell>
											<MembershipBadge membership={customer.membership} />
										</TableCell>
										<TableCell className="text-center font-mono text-[11px] tabular-nums">
											{customer.orderCount}
										</TableCell>
										<TableCell className="text-muted-foreground hidden lg:table-cell">
											{formatDate(customer.createdAt)}
										</TableCell>
										<TableCell>
											<DropdownMenu>
												<DropdownMenuTrigger
													render={
														<Button
															variant="ghost"
															size="icon-sm"
															aria-label="Customer actions"
														/>
													}
												>
													<MoreHorizontal className="size-4" />
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end" className="bg-card">
													<DropdownMenuGroup>
														<DropdownMenuLabel>Manage</DropdownMenuLabel>
														<DropdownMenuItem
															render={
																<Link
																	to="/customers/$customerId"
																	params={{ customerId: customer.id }}
																/>
															}
														>
															<Eye className="size-3.5" />
															View details
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => {
																setCustomerToEdit(customer);
																setFormOpen(true);
															}}
														>
															<Pencil className="size-3.5" />
															Edit
														</DropdownMenuItem>
													</DropdownMenuGroup>
													<DropdownMenuSeparator />
													<DropdownMenuItem
														variant="destructive"
														disabled={customer.orderCount > 0}
														title={
															customer.orderCount > 0
																? "Customers with existing orders cannot be removed"
																: "Remove customer"
														}
														onClick={() => setCustomerToDelete(customer)}
													>
														<Trash2 className="size-3.5" />
														Remove
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					)}

					{!customersQuery.isLoading &&
						!customersQuery.isError &&
						customers.length > 0 && (
							<Pagination
								page={page}
								pageSize={PAGE_SIZE}
								total={total}
								onPageChange={setPage}
							/>
						)}
				</CardContent>
			</Card>

			<CustomerFormDialog
				open={formOpen}
				onOpenChange={(open) => {
					setFormOpen(open);
					if (!open) {
						setCustomerToEdit(undefined);
					}
				}}
				customer={customerToEdit}
				onSaved={() => setCustomerToEdit(undefined)}
			/>

			<ConfirmDialog
				open={Boolean(customerToDelete)}
				onOpenChange={(open) => {
					if (!open) {
						setCustomerToDelete(undefined);
					}
				}}
				title="Remove customer"
				description={`Remove "${customerToDelete?.firstName ?? ""} ${customerToDelete?.lastName ?? ""}" from the clientele? Customers with existing orders cannot be removed.`}
				confirmLabel="Remove customer"
				isPending={deleteCustomer.isPending}
				onConfirm={handleDelete}
			/>
		</div>
	);
}
