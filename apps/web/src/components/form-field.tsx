import { cn } from "@comic-book-catalogue/ui/lib/utils";
import type { ReactNode } from "react";

type FormFieldProps = {
	label: string;
	htmlFor: string;
	error?: string;
	hint?: string;
	children: ReactNode;
	className?: string;
};

export function FormField({
	label,
	htmlFor,
	error,
	hint,
	children,
	className,
}: FormFieldProps) {
	return (
		<div className={cn("space-y-1.5", className)}>
			<label htmlFor={htmlFor} className="text-xs leading-none font-medium">
				{label}
			</label>
			{children}
			{error ? (
				<p className="text-[11px] text-rose-600 dark:text-rose-400">{error}</p>
			) : (
				hint && <p className="text-muted-foreground text-[11px]">{hint}</p>
			)}
		</div>
	);
}
