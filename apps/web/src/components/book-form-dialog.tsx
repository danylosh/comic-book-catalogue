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
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { FilterSelect } from "@/components/filter-select";
import { FormField } from "@/components/form-field";
import type { Book, BookCondition } from "@/lib/constants";
import { BOOK_CONDITIONS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/format";
import { useCreateBook, useUpdateBook } from "@/lib/queries";

type BookFormValues = {
	title: string;
	author: string;
	publisher: string;
	publicationYear: string;
	condition: BookCondition;
	price: string;
	stock: string;
	categoryId: string;
};

type FieldErrors = Partial<Record<keyof BookFormValues, string>>;

type BookFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	book?: Book;
	categories: CategoryGetAllResponse;
	onSaved?: (book: Book) => void;
};

const getDefaultValues = (
	book?: Book,
	categories?: CategoryGetAllResponse,
): BookFormValues => ({
	title: book?.title ?? "",
	author: book?.author ?? "",
	publisher: book?.publisher ?? "",
	publicationYear: book ? String(book.publicationYear) : "",
	condition: book?.condition ?? "GOOD",
	price: book ? String(book.price) : "",
	stock: book ? String(book.stock) : "1",
	categoryId: book?.category.id ?? categories?.[0]?.id ?? "",
});

export function BookFormDialog({
	open,
	onOpenChange,
	book,
	categories,
	onSaved,
}: BookFormDialogProps) {
	const [values, setValues] = useState<BookFormValues>(() =>
		getDefaultValues(book, categories),
	);
	const [errors, setErrors] = useState<FieldErrors>({});
	const createBook = useCreateBook();
	const updateBook = useUpdateBook();
	const isEditing = Boolean(book);
	const isPending = createBook.isPending || updateBook.isPending;
	const defaultValues = useMemo(
		() => getDefaultValues(book, categories),
		[book, categories],
	);

	useEffect(() => {
		if (open) {
			setValues(defaultValues);
			setErrors({});
		}
	}, [open, defaultValues]);

	const updateField = <Key extends keyof BookFormValues>(
		key: Key,
		value: BookFormValues[Key],
	) => {
		setValues((current) => ({ ...current, [key]: value }));
		setErrors((current) => ({ ...current, [key]: undefined }));
	};

	const validate = () => {
		const nextErrors: FieldErrors = {};
		const publicationYear = Number(values.publicationYear);
		const price = Number(values.price);
		const stock = Number(values.stock);

		if (!values.title.trim()) {
			nextErrors.title = "Title is required.";
		}
		if (!values.author.trim()) {
			nextErrors.author = "Author is required.";
		}
		if (!values.publisher.trim()) {
			nextErrors.publisher = "Publisher is required.";
		}
		if (
			!Number.isInteger(publicationYear) ||
			publicationYear < 1900 ||
			publicationYear > new Date().getFullYear() + 1
		) {
			nextErrors.publicationYear = `Enter a year between 1900 and ${new Date().getFullYear() + 1}.`;
		}
		if (!Number.isFinite(price) || price < 0) {
			nextErrors.price = "Enter a price of 0 or more.";
		}
		if (!Number.isInteger(stock) || stock < 0) {
			nextErrors.stock = "Stock must be a whole number of 0 or more.";
		}
		if (!values.categoryId) {
			nextErrors.categoryId = "Choose a category.";
		}

		setErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	};

	const handleSubmit = () => {
		if (!validate()) {
			return;
		}

		const input = {
			title: values.title.trim(),
			author: values.author.trim(),
			publisher: values.publisher.trim(),
			publicationYear: Number(values.publicationYear),
			condition: values.condition,
			price: Number(values.price),
			stock: Number(values.stock),
			categoryId: values.categoryId,
		};

		if (book) {
			updateBook.mutate(
				{ id: book.id, input },
				{
					onSuccess: (updatedBook) => {
						toast.success("Comic book updated.");
						onOpenChange(false);
						onSaved?.(updatedBook);
					},
					onError: (error) => toast.error(getErrorMessage(error)),
				},
			);
		} else {
			createBook.mutate(input, {
				onSuccess: (createdBook) => {
					toast.success("Comic book added to the catalogue.");
					onOpenChange(false);
					onSaved?.(createdBook);
				},
				onError: (error) => toast.error(getErrorMessage(error)),
			});
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-h-[92svh] overflow-y-auto sm:max-w-2xl">
				<DialogHeader>
					<DialogTitle>
						{isEditing ? "Edit comic book" : "Add comic book"}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? "Update the catalogue record. Changes are visible immediately."
							: "Add a second-hand issue to the catalogue. All fields can be edited later."}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 sm:grid-cols-2">
					<FormField
						label="Title"
						htmlFor="book-title"
						error={errors.title}
						className="sm:col-span-2"
					>
						<Input
							id="book-title"
							value={values.title}
							onChange={(event) => updateField("title", event.target.value)}
							placeholder="e.g. The Sandman Vol. 1"
						/>
					</FormField>

					<FormField label="Author" htmlFor="book-author" error={errors.author}>
						<Input
							id="book-author"
							value={values.author}
							onChange={(event) => updateField("author", event.target.value)}
							placeholder="e.g. Neil Gaiman"
						/>
					</FormField>

					<FormField
						label="Publisher"
						htmlFor="book-publisher"
						error={errors.publisher}
					>
						<Input
							id="book-publisher"
							value={values.publisher}
							onChange={(event) => updateField("publisher", event.target.value)}
							placeholder="e.g. DC Comics"
						/>
					</FormField>

					<FormField
						label="Publication year"
						htmlFor="book-year"
						error={errors.publicationYear}
					>
						<Input
							id="book-year"
							type="number"
							inputMode="numeric"
							min={1900}
							max={new Date().getFullYear() + 1}
							value={values.publicationYear}
							onChange={(event) =>
								updateField("publicationYear", event.target.value)
							}
							placeholder="1988"
						/>
					</FormField>

					<FormField
						label="Category"
						htmlFor="book-category"
						error={errors.categoryId}
					>
						<FilterSelect
							id="book-category"
							value={values.categoryId}
							onValueChange={(value) => updateField("categoryId", value)}
							options={categories.map((category) => ({
								value: category.id,
								label: category.name,
							}))}
							placeholder={
								categories.length === 0
									? "Create a category first"
									: "Choose a category"
							}
							disabled={categories.length === 0}
						/>
					</FormField>

					<FormField label="Condition" htmlFor="book-condition">
						<FilterSelect
							id="book-condition"
							value={values.condition}
							onValueChange={(value) =>
								updateField("condition", value as BookCondition)
							}
							options={BOOK_CONDITIONS}
						/>
					</FormField>

					<FormField
						label="Price (USD)"
						htmlFor="book-price"
						error={errors.price}
						hint="Selling price for one copy."
					>
						<Input
							id="book-price"
							type="number"
							inputMode="decimal"
							min="0"
							step="0.01"
							value={values.price}
							onChange={(event) => updateField("price", event.target.value)}
							placeholder="24.99"
						/>
					</FormField>

					<FormField
						label="Stock"
						htmlFor="book-stock"
						error={errors.stock}
						hint="Copies currently on the shelf."
					>
						<Input
							id="book-stock"
							type="number"
							inputMode="numeric"
							min="0"
							step="1"
							value={values.stock}
							onChange={(event) => updateField("stock", event.target.value)}
							placeholder="1"
						/>
					</FormField>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isPending}
					>
						Cancel
					</Button>
					<Button
						onClick={handleSubmit}
						disabled={isPending || categories.length === 0}
					>
						{isPending && <Loader2 className="size-3.5 animate-spin" />}
						{isEditing ? "Save changes" : "Add comic book"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
