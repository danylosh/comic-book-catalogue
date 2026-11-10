import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "@comic-book-catalogue/ui/components/empty";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
	icon: LucideIcon;
	title: string;
	description?: string;
	action?: ReactNode;
	className?: string;
};

export function EmptyState({
	icon: Icon,
	title,
	description,
	action,
	className,
}: EmptyStateProps) {
	return (
		<Empty className={cn("bg-card/50 border border-dashed", className)}>
			<EmptyHeader>
				<EmptyMedia variant="icon">
					<Icon />
				</EmptyMedia>
				<EmptyTitle>{title}</EmptyTitle>
				{description && <EmptyDescription>{description}</EmptyDescription>}
			</EmptyHeader>
			{action && <EmptyContent>{action}</EmptyContent>}
		</Empty>
	);
}

type ErrorStateProps = {
	title?: string;
	message: string;
	onRetry?: () => void;
	className?: string;
};

export function ErrorState({
	title = "Unable to load data",
	message,
	onRetry,
	className,
}: ErrorStateProps) {
	return (
		<Empty
			className={cn(
				"border border-dashed border-rose-500/30 bg-rose-500/5",
				className,
			)}
		>
			<EmptyHeader>
				<EmptyMedia
					variant="icon"
					className="bg-rose-500/10 text-rose-600 dark:text-rose-300"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="1.8"
						aria-hidden="true"
					>
						<path d="M12 9v4m0 4h.01M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0Z" />
					</svg>
				</EmptyMedia>
				<EmptyTitle>{title}</EmptyTitle>
				<EmptyDescription>{message}</EmptyDescription>
			</EmptyHeader>
			{onRetry && (
				<EmptyContent>
					<Button variant="outline" onClick={onRetry}>
						Try again
					</Button>
				</EmptyContent>
			)}
		</Empty>
	);
}
