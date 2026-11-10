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
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
	ArrowLeft,
	CalendarDays,
	Clock3,
	Package,
	Pencil,
	Tag,
	Trash2,
	TrendingUp,
	UserRound,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { BookCover } from "@/components/book-cover";
import { BookFormDialog } from "@/components/book-form-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ErrorState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { ConditionBadge } from "@/components/status-badges";
import { BOOK_CONDITION_LABELS } from "@/lib/constants";
import { formatCurrency, formatDateTime, getErrorMessage } from "@/lib/format";
import { useBook, useCategories, useDeleteBook } from "@/lib/queries";

export const Route = createFileRoute("/_auth/catalogue/$bookId")({
	component: BookDetailPage,
});

function DetailRow({
	icon: Icon,
	label,
	value,
}: {
	icon: typeof UserRound;
	label: string;
	value: string;
}) {
	return (
		<div className="border-border/70 flex items-start gap-3 border-b py-2.5 last:border-0">
			<Icon className="text-muted-foreground mt-0.5 size-3.5 shrink-0" />
			<div className="min-w-0">
				<dt className="text-muted-foreground text-[10px]">{label}</dt>
				<dd className="mt-0.5 truncate text-xs font-medium">{value}</dd>
			</div>
		</div>
	);
}

function BookDetailPage() {
	const { bookId } = Route.useParams();
	const bookQuery = useBook(bookId);
	const categoriesQuery = useCategories();
	const deleteBook = useDeleteBook();
	const navigate = useNavigate();
	const [editOpen, setEditOpen] = useState(false);
	const [deleteOpen, setDeleteOpen] = useState(false);

	const book = bookQuery.data;

	const handleDelete = () => {
		if (!book) {
			return;
		}

		deleteBook.mutate(book.id, {
			onSuccess: () => {
				toast.success("Comic book removed from the catalogue.");
				setDeleteOpen(false);
				navigate({ to: "/catalogue" });
			},
			onError: (error) =>
				toast.error(
					`${getErrorMessage(error)} It may be referenced by an existing order.`,
				),
		});
	};

	if (bookQuery.isLoading) {
		return (
			<div className="space-y-6">
				<Skeleton className="h-4 w-32" />
				<div className="grid gap-6 lg:grid-cols-[260px_1fr]">
					<Skeleton className="aspect-[2/3] w-full max-w-[260px]" />
					<div className="space-y-4">
						<Skeleton className="h-8 w-2/3" />
						<Skeleton className="h-4 w-1/3" />
						<Skeleton className="h-40 w-full" />
					</div>
				</div>
			</div>
		);
	}

	if (bookQuery.isError || !book) {
		return (
			<div className="space-y-6">
				<Button
					variant="ghost"
					size="sm"
					nativeButton={false}
					render={<Link to="/catalogue" />}
				>
					<ArrowLeft className="size-3.5" />
					Back to catalogue
				</Button>
				<ErrorState
					title="Comic book not found"
					message={getErrorMessage(bookQuery.error)}
					onRetry={() => bookQuery.refetch()}
				/>
			</div>
		);
	}

	return (
		<div className="space-y-5">
			<div className="text-muted-foreground flex items-center gap-2 text-xs">
				<Link
					to="/catalogue"
					className="hover:text-foreground underline-offset-4 hover:underline"
				>
					Catalogue
				</Link>
				<span>/</span>
				<span className="text-foreground line-clamp-1">{book.title}</span>
			</div>

			<PageHeader
				eyebrow={book.category.name}
				title={book.title}
				description={`${book.author} · ${book.publisher}`}
				actions={
					<>
						<Button variant="outline" onClick={() => setEditOpen(true)}>
							<Pencil className="size-3.5" />
							Edit
						</Button>
						<Button variant="destructive" onClick={() => setDeleteOpen(true)}>
							<Trash2 className="size-3.5" />
							Remove
						</Button>
					</>
				}
			/>

			<div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
				<div className="space-y-4">
					<Card>
						<CardContent className="flex justify-center">
							<BookCover
								title={book.title}
								author={book.author}
								size="lg"
								className="w-full max-w-56"
							/>
						</CardContent>
					</Card>
					<div className="border-border bg-card border p-3">
						<p className="text-muted-foreground font-mono text-[9px] tracking-[0.18em] uppercase">
							Inventory value
						</p>
						<p className="mt-1 text-xl font-semibold tabular-nums">
							{formatCurrency(book.price * book.stock)}
						</p>
						<p className="text-muted-foreground mt-1 text-[10px]">
							{formatCurrency(book.price)} × {book.stock} copies
						</p>
					</div>
				</div>

				<div className="space-y-4">
					<div className="grid gap-4 sm:grid-cols-3">
						<div className="border-border bg-card border p-4">
							<div className="flex items-center justify-between">
								<p className="text-muted-foreground font-mono text-[9px] tracking-[0.16em] uppercase">
									Price
								</p>
								<TrendingUp className="text-muted-foreground size-3.5" />
							</div>
							<p className="mt-3 text-2xl font-semibold tabular-nums">
								{formatCurrency(book.price)}
							</p>
							<p className="text-muted-foreground mt-1 text-[10px]">
								Current shelf price
							</p>
						</div>
						<div className="border-border bg-card border p-4">
							<div className="flex items-center justify-between">
								<p className="text-muted-foreground font-mono text-[9px] tracking-[0.16em] uppercase">
									Stock
								</p>
								<Package className="text-muted-foreground size-3.5" />
							</div>
							<p className="mt-3 text-2xl font-semibold tabular-nums">
								{book.stock}
							</p>
							<p className="text-muted-foreground mt-1 text-[10px]">
								{book.stock === 0
									? "Out of stock"
									: book.stock <= 3
										? "Low stock"
										: "In stock"}
							</p>
						</div>
						<div className="border-border bg-card border p-4">
							<div className="flex items-center justify-between">
								<p className="text-muted-foreground font-mono text-[9px] tracking-[0.16em] uppercase">
									Condition
								</p>
								<Tag className="text-muted-foreground size-3.5" />
							</div>
							<div className="mt-3">
								<ConditionBadge
									condition={book.condition}
									className="h-6 px-2 text-[10px]"
								/>
							</div>
							<p className="text-muted-foreground mt-2 text-[10px]">
								Graded at intake
							</p>
						</div>
					</div>

					<Card>
						<CardHeader>
							<CardTitle>Catalogue record</CardTitle>
							<CardDescription>
								The details customers and staff rely on.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<dl className="grid gap-x-8 sm:grid-cols-2">
								<DetailRow
									icon={UserRound}
									label="Author / writer"
									value={book.author}
								/>
								<DetailRow
									icon={Tag}
									label="Publisher"
									value={book.publisher}
								/>
								<DetailRow
									icon={CalendarDays}
									label="Publication year"
									value={String(book.publicationYear)}
								/>
								<DetailRow
									icon={Package}
									label="Category"
									value={book.category.name}
								/>
								<DetailRow
									icon={Tag}
									label="Condition grade"
									value={BOOK_CONDITION_LABELS[book.condition]}
								/>
								<DetailRow
									icon={Clock3}
									label="Catalogue ID"
									value={book.id.slice(0, 8).toUpperCase()}
								/>
							</dl>
							<Separator className="my-3" />
							<div className="text-muted-foreground flex flex-col gap-1 text-[10px] sm:flex-row sm:items-center sm:justify-between">
								<span>Added {formatDateTime(book.createdAt)}</span>
								<span>Last updated {formatDateTime(book.updatedAt)}</span>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			<BookFormDialog
				open={editOpen}
				onOpenChange={setEditOpen}
				book={book}
				categories={categoriesQuery.data ?? []}
			/>

			<ConfirmDialog
				open={deleteOpen}
				onOpenChange={setDeleteOpen}
				title="Remove comic book"
				description={`Remove "${book.title}" from the catalogue? This cannot be undone. Comic books used in an order cannot be removed.`}
				confirmLabel="Remove comic book"
				isPending={deleteBook.isPending}
				onConfirm={handleDelete}
			/>
		</div>
	);
}
