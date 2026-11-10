import type { BookGetByIdResponse } from "@comic-book-catalogue/types/book/response";
import type { CustomerGetByIdResponse } from "@comic-book-catalogue/types/customer/response";
import type { OrderGetByIdResponse } from "@comic-book-catalogue/types/order/response";

export type BookCondition = BookGetByIdResponse["condition"];
export type Membership = CustomerGetByIdResponse["membership"];
export type OrderStatus = OrderGetByIdResponse["status"];
export type Book = BookGetByIdResponse;
export type Customer = CustomerGetByIdResponse;
export type Order = OrderGetByIdResponse;

export const BOOK_CONDITIONS: { value: BookCondition; label: string }[] = [
	{ value: "MINT", label: "Mint" },
	{ value: "NEAR_MINT", label: "Near mint" },
	{ value: "VERY_FINE", label: "Very fine" },
	{ value: "FINE", label: "Fine" },
	{ value: "VERY_GOOD", label: "Very good" },
	{ value: "GOOD", label: "Good" },
	{ value: "FAIR", label: "Fair" },
	{ value: "POOR", label: "Poor" },
];

export const MEMBERSHIPS: { value: Membership; label: string }[] = [
	{ value: "NONE", label: "No membership" },
	{ value: "BASIC", label: "Basic" },
	{ value: "PREMIUM", label: "Premium" },
];

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
	{ value: "NEW", label: "New" },
	{ value: "PROCESSING", label: "Processing" },
	{ value: "COMPLETED", label: "Completed" },
	{ value: "CANCELLED", label: "Cancelled" },
];

export const BOOK_CONDITION_LABELS = Object.fromEntries(
	BOOK_CONDITIONS.map((condition) => [condition.value, condition.label]),
) as Record<BookCondition, string>;

export const MEMBERSHIP_LABELS = Object.fromEntries(
	MEMBERSHIPS.map((membership) => [membership.value, membership.label]),
) as Record<Membership, string>;

export const ORDER_STATUS_LABELS = Object.fromEntries(
	ORDER_STATUSES.map((status) => [status.value, status.label]),
) as Record<OrderStatus, string>;

export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
	NEW: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
	PROCESSING:
		"border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
	COMPLETED:
		"border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
	CANCELLED:
		"border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export const MEMBERSHIP_STYLES: Record<Membership, string> = {
	NONE: "border-border bg-muted/50 text-muted-foreground",
	BASIC: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
	PREMIUM:
		"border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

export const CONDITION_STYLES: Record<BookCondition, string> = {
	MINT: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
	NEAR_MINT:
		"border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
	VERY_FINE:
		"border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300",
	FINE: "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
	VERY_GOOD:
		"border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
	GOOD: "border-border bg-muted/60 text-muted-foreground",
	FAIR: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
	POOR: "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export const BOOK_SORT_OPTIONS = [
	{ value: "createdAt", label: "Recently added" },
	{ value: "title", label: "Title A–Z" },
	{ value: "publicationYear", label: "Publication year" },
	{ value: "price", label: "Price" },
];

export const CUSTOMER_SORT_OPTIONS = [
	{ value: "createdAt", label: "Recently added" },
	{ value: "firstName", label: "First name" },
	{ value: "lastName", label: "Last name" },
	{ value: "email", label: "Email" },
];

export const ORDER_SORT_OPTIONS = [
	{ value: "orderDate", label: "Newest first" },
	{ value: "orderNumber", label: "Order number" },
	{ value: "totalPrice", label: "Order total" },
];

export const PAGE_SIZE = 10;
