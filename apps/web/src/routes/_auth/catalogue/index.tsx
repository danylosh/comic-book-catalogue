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
	BookOpenText,
	Eye,
	MoreHorizontal,
	Pencil,
	Plus,
	RotateCcw,
	Settings2,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BookCover } from "@/components/book-cover";
import { BookFormDialog } from "@/components/book-form-dialog";
import { CategoryManagerDialog } from "@/components/category-manager-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState, ErrorState } from "@/components/empty-state";
import { FilterSelect } from "@/components/filter-select";
import { TableLoading } from "@/components/loading-states";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { SearchInput } from "@/components/search-input";
import { ConditionBadge } from "@/components/status-badges";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Book, BookCondition } from "@/lib/constants";
import { BOOK_CONDITIONS, PAGE_SIZE } from "@/lib/constants";
import { formatCurrency, getErrorMessage, pluralize } from "@/lib/format";
import { useBooks, useCategories, useDeleteBook } from "@/lib/queries";

export const Route = createFileRoute("/_auth/catalogue/")({
	component: CataloguePage,
});

const sortOptions = [
	{ value: "createdAt:desc", label: "Recently added" },
	{ value: "title:asc", label: "Title A–Z" },
	{ value: "title:desc", label: "Title Z–A" },
	{ value: "publicationYear:desc", label: "Newest publication" },
	{ value: "publicationYear:asc", label: "Oldest publication" },
	{ value: "price:asc", label: "Price low to high" },
	{ value: "price:desc", label: "Price high to low" },
] as const;

function CataloguePage() {
	const [search, setSearch] = useState("");
	const [categoryId, setCategoryId] = useState("all");
	const [condition, setCondition] = useState("all");
	const [sort, setSort] = useState<string>("createdAt:desc");
	const [page, setPage] = useState(1);
	const [formOpen, setFormOpen] = useState(false);
	const [bookToEdit, setBookToEdit] = useState<Book | undefined>();
	const [bookToDelete, setBookToDelete] = useState<Book | undefined>();
	const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);

	const debouncedSearch = useDebouncedValue(search, 300);
	const [sortBy, sortOrder] = sort.split(":") as [
		"createdAt" | "title" | "publicationYear" | "price",
		"asc" | "desc",
	];

	const booksQuery = useBooks({
		search: debouncedSearch.trim() || undefined,
		categoryId: categoryId === "all" ? undefined : categoryId,
		condition: condition === "all" ? undefined : (condition as BookCondition),
		sortBy,
		sortOrder,
		page,
		pageSize: PAGE_SIZE,
	});
	const categoriesQuery = useCategories();
	const deleteBook = useDeleteBook();
	const categories = categoriesQuery.data ?? [];
	const books = booksQuery.data?.items ?? [];
	const total = booksQuery.data?.total ?? 0;

	const hasFilters =
		search.trim() !== "" ||
		categoryId !== "all" ||
		condition !== "all" ||
		sort !== "createdAt:desc";

	const resetFilters = () => {
		setSearch("");
		setCategoryId("all");
		setCondition("all");
		setSort("createdAt:desc");
		setPage(1);
	};

	const handleDelete = () => {
		if (!bookToDelete) {
			return;
		}

		deleteBook.mutate(bookToDelete.id, {
			onSuccess: () => {
				toast.success("Comic book removed from the catalogue.");
				setBookToDelete(undefined);
			},
			onError: (error) =>
				toast.error(
					getErrorMessage(error) ||
						"Could not remove this comic book. It may be referenced by an existing order.",
				),
		});
	};

	return (
		<div className="space-y-5">
			<PageHeader
				eyebrow="Inventory"
				title="Catalogue"
				description="Browse, filter and maintain every second-hand issue in the store."
				actions={
					<>
						<Button
							variant="outline"
							onClick={() => setCategoryDialogOpen(true)}
						>
							<Settings2 className="size-3.5" />
							Categories
						</Button>
						<Button onClick={() => setFormOpen(true)}>
							<Plus className="size-3.5" />
							Add comic
						</Button>
					</>
				}
			/>

			<Card>
				<CardHeader className="gap-1">
					<div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<CardTitle>Catalogue list</CardTitle>
							<CardDescription>
								{booksQuery.isLoading
									? "Loading the shelves…"
									: hasFilters
										? `${pluralize(total, "comic book")} ${total === 1 ? "matches" : "match"} your filters`
										: `${pluralize(total, "comic book")} in stock`}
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
					<div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
						<SearchInput
							value={search}
							onValueChange={(value) => {
								setSearch(value);
								setPage(1);
							}}
							placeholder="Search title, author or publisher…"
						/>
						<FilterSelect
							value={categoryId}
							onValueChange={(value) => {
								setCategoryId(value);
								setPage(1);
							}}
							options={[
								{ value: "all", label: "All categories" },
								...categories.map((category) => ({
									value: category.id,
									label: category.name,
								})),
							]}
							aria-label="Filter by category"
						/>
						<FilterSelect
							value={condition}
							onValueChange={(value) => {
								setCondition(value);
								setPage(1);
							}}
							options={[
								{ value: "all", label: "All conditions" },
								...BOOK_CONDITIONS.map((item) => ({
									value: item.value,
									label: item.label,
								})),
							]}
							aria-label="Filter by condition"
						/>
						<FilterSelect
							value={sort}
							onValueChange={(value) => {
								setSort(value);
								setPage(1);
							}}
							options={[...sortOptions]}
							aria-label="Sort catalogue"
						/>
					</div>

					{booksQuery.isError ? (
						<ErrorState
							message={getErrorMessage(booksQuery.error)}
							onRetry={() => booksQuery.refetch()}
						/>
					) : booksQuery.isLoading ? (
						<TableLoading columns={6} rows={7} />
					) : books.length === 0 ? (
						<EmptyState
							icon={BookOpenText}
							title={
								hasFilters
									? "No matching comic books"
									: "The catalogue is empty"
							}
							description={
								hasFilters
									? "Try a different search, category or condition."
									: "Add the first comic book to start building the catalogue."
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
										Add comic
									</Button>
								)
							}
						/>
					) : (
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Comic book</TableHead>
									<TableHead className="hidden md:table-cell">
										Category
									</TableHead>
									<TableHead>Condition</TableHead>
									<TableHead className="hidden lg:table-cell">Year</TableHead>
									<TableHead className="text-right">Price</TableHead>
									<TableHead className="hidden text-right sm:table-cell">
										Stock
									</TableHead>
									<TableHead className="w-10" />
								</TableRow>
							</TableHeader>
							<TableBody>
								{books.map((book) => (
									<TableRow key={book.id}>
										<TableCell>
											<div className="flex items-center gap-2.5">
												<BookCover title={book.title} />
												<div className="min-w-0">
													<Link
														to="/catalogue/$bookId"
														params={{ bookId: book.id }}
														className="line-clamp-1 max-w-[18rem] text-xs font-medium underline-offset-4 hover:underline"
													>
														{book.title}
													</Link>
													<p className="text-muted-foreground mt-0.5 line-clamp-1 max-w-[18rem] text-[10px]">
														{book.author} · {book.publisher}
													</p>
												</div>
											</div>
										</TableCell>
										<TableCell className="hidden md:table-cell">
											<span className="border-border bg-muted/40 inline-flex border px-1.5 py-0.5 text-[10px]">
												{book.category.name}
											</span>
										</TableCell>
										<TableCell>
											<ConditionBadge condition={book.condition} />
										</TableCell>
										<TableCell className="text-muted-foreground hidden font-mono text-[11px] lg:table-cell">
											{book.publicationYear}
										</TableCell>
										<TableCell className="text-right font-medium tabular-nums">
											{formatCurrency(book.price)}
										</TableCell>
										<TableCell className="hidden text-right sm:table-cell">
											<span
												className={
													book.stock <= 3
														? "font-mono text-[11px] text-amber-700 dark:text-amber-300"
														: "text-muted-foreground font-mono text-[11px]"
												}
											>
												{book.stock}
											</span>
										</TableCell>
										<TableCell>
											<DropdownMenu>
												<DropdownMenuTrigger
													render={
														<Button
															variant="ghost"
															size="icon-sm"
															aria-label="Book actions"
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
																	to="/catalogue/$bookId"
																	params={{ bookId: book.id }}
																/>
															}
														>
															<Eye className="size-3.5" />
															View details
														</DropdownMenuItem>
														<DropdownMenuItem
															onClick={() => {
																setBookToEdit(book);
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
														onClick={() => setBookToDelete(book)}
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

					{!booksQuery.isLoading && !booksQuery.isError && books.length > 0 && (
						<Pagination
							page={page}
							pageSize={PAGE_SIZE}
							total={total}
							onPageChange={setPage}
						/>
					)}
				</CardContent>
			</Card>

			<BookFormDialog
				open={formOpen}
				onOpenChange={(open) => {
					setFormOpen(open);
					if (!open) {
						setBookToEdit(undefined);
					}
				}}
				book={bookToEdit}
				categories={categories}
				onSaved={() => setBookToEdit(undefined)}
			/>

			<CategoryManagerDialog
				open={categoryDialogOpen}
				onOpenChange={setCategoryDialogOpen}
				categories={categoriesQuery.data}
				isLoading={categoriesQuery.isLoading}
			/>

			<ConfirmDialog
				open={Boolean(bookToDelete)}
				onOpenChange={(open) => {
					if (!open) {
						setBookToDelete(undefined);
					}
				}}
				title="Remove comic book"
				description={`Remove "${bookToDelete?.title ?? ""}" from the catalogue? This cannot be undone. Comic books used in an order cannot be removed.`}
				confirmLabel="Remove comic book"
				isPending={deleteBook.isPending}
				onConfirm={handleDelete}
			/>
		</div>
	);
}
