import { Skeleton } from "@comic-book-catalogue/ui/components/skeleton";

const SKELETON_KEYS = Array.from(
	{ length: 20 },
	(_, index) => `skeleton-${index}`,
);

type TableLoadingProps = {
	columns?: number;
	rows?: number;
};

export function TableLoading({ columns = 5, rows = 6 }: TableLoadingProps) {
	return (
		<div className="divide-border divide-y">
			{SKELETON_KEYS.slice(0, rows).map((rowKey) => (
				<div key={rowKey} className="flex items-center gap-4 px-3 py-3">
					{SKELETON_KEYS.slice(0, columns).map((columnKey, columnIndex) => (
						<Skeleton
							key={columnKey}
							className={columnIndex === 0 ? "h-5 w-1/3" : "h-4 flex-1"}
						/>
					))}
				</div>
			))}
		</div>
	);
}

type CardsLoadingProps = {
	count?: number;
	className?: string;
};

export function CardsLoading({ count = 4, className = "" }: CardsLoadingProps) {
	return (
		<div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-4 ${className}`}>
			{SKELETON_KEYS.slice(0, count).map((key) => (
				<div key={key} className="border-border bg-card space-y-4 border p-4">
					<div className="flex items-center justify-between">
						<Skeleton className="h-3 w-24" />
						<Skeleton className="size-8" />
					</div>
					<Skeleton className="h-8 w-28" />
					<Skeleton className="h-3 w-36" />
				</div>
			))}
		</div>
	);
}
