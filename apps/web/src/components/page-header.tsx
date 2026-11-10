import { cn } from "@comic-book-catalogue/ui/lib/utils";
import type { ReactNode } from "react";

type PageHeaderProps = {
	eyebrow?: string;
	title: string;
	description?: string;
	actions?: ReactNode;
	className?: string;
};

export function PageHeader({
	eyebrow,
	title,
	description,
	actions,
	className,
}: PageHeaderProps) {
	return (
		<div
			className={cn(
				"flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
				className,
			)}
		>
			<div className="space-y-1">
				{eyebrow && (
					<p className="text-muted-foreground font-mono text-[10px] font-medium tracking-[0.2em] uppercase">
						{eyebrow}
					</p>
				)}
				<h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
					{title}
				</h1>
				{description && (
					<p className="text-muted-foreground max-w-2xl text-sm text-balance">
						{description}
					</p>
				)}
			</div>
			{actions && (
				<div className="flex shrink-0 flex-wrap items-center gap-2">
					{actions}
				</div>
			)}
		</div>
	);
}
