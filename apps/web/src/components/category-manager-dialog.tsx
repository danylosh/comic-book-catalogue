import type { CategoryGetAllResponse } from "@comic-book-catalogue/types/category/response";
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
import { Skeleton } from "@comic-book-catalogue/ui/components/skeleton";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { getErrorMessage } from "@/lib/format";
import {
	useCreateCategory,
	useDeleteCategory,
	useUpdateCategory,
} from "@/lib/queries";

const CATEGORY_SKELETON_KEYS = [
	"category-1",
	"category-2",
	"category-3",
	"category-4",
] as const;

type CategoryManagerDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	categories: CategoryGetAllResponse | undefined;
	isLoading?: boolean;
};

export function CategoryManagerDialog({
	open,
	onOpenChange,
	categories,
	isLoading = false,
}: CategoryManagerDialogProps) {
	const [newName, setNewName] = useState("");
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editingName, setEditingName] = useState("");
	const [categoryToDelete, setCategoryToDelete] = useState<
		CategoryGetAllResponse[number] | undefined
	>();

	const createCategory = useCreateCategory();
	const updateCategory = useUpdateCategory();
	const deleteCategory = useDeleteCategory();

	useEffect(() => {
		if (!open) {
			setNewName("");
			setEditingId(null);
			setEditingName("");
			setCategoryToDelete(undefined);
		}
	}, [open]);

	const handleCreate = () => {
		if (!newName.trim()) {
			return;
		}

		createCategory.mutate(
			{ name: newName.trim() },
			{
				onSuccess: () => {
					setNewName("");
					toast.success("Category created.");
				},
				onError: (error) => toast.error(getErrorMessage(error)),
			},
		);
	};

	const handleRename = (id: string) => {
		if (!editingName.trim()) {
			return;
		}

		updateCategory.mutate(
			{ id, input: { name: editingName.trim() } },
			{
				onSuccess: () => {
					setEditingId(null);
					setEditingName("");
					toast.success("Category renamed.");
				},
				onError: (error) => toast.error(getErrorMessage(error)),
			},
		);
	};

	const handleDelete = () => {
		if (!categoryToDelete) {
			return;
		}

		deleteCategory.mutate(categoryToDelete.id, {
			onSuccess: () => {
				setCategoryToDelete(undefined);
				toast.success("Category removed.");
			},
			onError: (error) =>
				toast.error(
					`${getErrorMessage(error)} Categories with comic books cannot be removed.`,
				),
		});
	};

	return (
		<>
			<Dialog open={open} onOpenChange={onOpenChange}>
				<DialogContent className="max-h-[88svh] overflow-y-auto sm:max-w-lg">
					<DialogHeader>
						<DialogTitle>Manage categories</DialogTitle>
						<DialogDescription>
							Categories organise the catalogue and power filters. A category
							can only be removed when no comic books use it.
						</DialogDescription>
					</DialogHeader>

					<div className="flex gap-2">
						<Input
							value={newName}
							onChange={(event) => setNewName(event.target.value)}
							placeholder="New category name"
							onKeyDown={(event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									handleCreate();
								}
							}}
						/>
						<Button
							onClick={handleCreate}
							disabled={!newName.trim() || createCategory.isPending}
						>
							{createCategory.isPending ? (
								<Loader2 className="size-3.5 animate-spin" />
							) : (
								<Plus className="size-3.5" />
							)}
							Add
						</Button>
					</div>

					<div className="divide-border border-border divide-y border">
						{isLoading &&
							CATEGORY_SKELETON_KEYS.map((key) => (
								<div
									key={key}
									className="flex items-center justify-between px-3 py-2.5"
								>
									<Skeleton className="h-4 w-32" />
									<Skeleton className="h-4 w-14" />
								</div>
							))}

						{!isLoading && categories?.length === 0 && (
							<p className="text-muted-foreground px-3 py-8 text-center text-xs">
								No categories yet. Add the first one above.
							</p>
						)}

						{categories?.map((category) => (
							<div
								key={category.id}
								className="flex items-center gap-2 px-3 py-2.5"
							>
								{editingId === category.id ? (
									<>
										<Input
											value={editingName}
											onChange={(event) => setEditingName(event.target.value)}
											className="h-7 flex-1"
											autoFocus
											onKeyDown={(event) => {
												if (event.key === "Enter") {
													event.preventDefault();
													handleRename(category.id);
												}
												if (event.key === "Escape") {
													setEditingId(null);
												}
											}}
										/>
										<Button
											variant="ghost"
											size="icon-sm"
											onClick={() => handleRename(category.id)}
											disabled={!editingName.trim() || updateCategory.isPending}
											aria-label={`Save ${category.name}`}
										>
											<Check className="size-3.5" />
										</Button>
										<Button
											variant="ghost"
											size="icon-sm"
											onClick={() => setEditingId(null)}
											aria-label="Cancel rename"
										>
											<X className="size-3.5" />
										</Button>
									</>
								) : (
									<>
										<span className="flex-1 truncate text-sm">
											{category.name}
										</span>
										<span className="text-muted-foreground mr-1 font-mono text-[10px]">
											{category.bookCount}{" "}
											{category.bookCount === 1 ? "book" : "books"}
										</span>
										<Button
											variant="ghost"
											size="icon-sm"
											onClick={() => {
												setEditingId(category.id);
												setEditingName(category.name);
											}}
											aria-label={`Rename ${category.name}`}
										>
											<Pencil className="size-3.5" />
										</Button>
										<Button
											variant="ghost"
											size="icon-sm"
											onClick={() => setCategoryToDelete(category)}
											disabled={category.bookCount > 0}
											title={
												category.bookCount > 0
													? "Move or remove its books before deleting this category"
													: "Delete category"
											}
											aria-label={`Delete ${category.name}`}
										>
											<Trash2 className="size-3.5" />
										</Button>
									</>
								)}
							</div>
						))}
					</div>

					<DialogFooter>
						<Button variant="outline" onClick={() => onOpenChange(false)}>
							Done
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			<ConfirmDialog
				open={Boolean(categoryToDelete)}
				onOpenChange={(nextOpen) => {
					if (!nextOpen) {
						setCategoryToDelete(undefined);
					}
				}}
				title="Delete category"
				description={`Remove "${categoryToDelete?.name ?? ""}" from the catalogue? This action cannot be undone.`}
				confirmLabel="Delete category"
				isPending={deleteCategory.isPending}
				onConfirm={handleDelete}
			/>
		</>
	);
}
