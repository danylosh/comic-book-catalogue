const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	year: "numeric",
	hour: "numeric",
	minute: "2-digit",
});

export const formatCurrency = (value: number) =>
	currencyFormatter.format(value);

export const formatDate = (value: string | Date) =>
	dateFormatter.format(typeof value === "string" ? new Date(value) : value);

export const formatDateTime = (value: string | Date) =>
	dateTimeFormatter.format(typeof value === "string" ? new Date(value) : value);

export const getInitials = (...parts: string[]) =>
	parts
		.filter(Boolean)
		.map((part) => part.trim().charAt(0).toUpperCase())
		.slice(0, 2)
		.join("");

export const getBookInitials = (title: string) =>
	title
		.replace(/[^\w\s]/g, "")
		.split(/\s+/)
		.filter((word) => word.length > 2)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

export const pluralize = (count: number, singular: string, plural?: string) =>
	`${count} ${count === 1 ? singular : (plural ?? `${singular}s`)}`;

export const getErrorMessage = (error: unknown) => {
	if (error instanceof Error) {
		return error.message;
	}

	return "Something went wrong. Please try again.";
};
