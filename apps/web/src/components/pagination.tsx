import { Button } from "@comic-book-catalogue/ui/components/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
	page: number;
	pageSize: number;
	total: number;
	onPageChange: (page: number) => void;
};

export function Pagination({
	page,
	pageSize,
	total,
	onPageChange,
}: PaginationProps) {
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
	const lastItem = Math.min(page * pageSize, total);

	return (
		<div className="border-border flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between">
			<p className="text-muted-foreground text-xs">
				Showing <span className="text-foreground font-medium">{firstItem}</span>
				–<span className="text-foreground font-medium">{lastItem}</span> of{" "}
				<span className="text-foreground font-medium">{total}</span>
			</p>
			<div className="flex items-center gap-2">
				<Button
					variant="outline"
					size="sm"
					onClick={() => onPageChange(page - 1)}
					disabled={page <= 1}
				>
					<ChevronLeft className="size-3.5" />
					Previous
				</Button>
				<span className="text-muted-foreground px-2 text-xs tabular-nums">
					{page} / {totalPages}
				</span>
				<Button
					variant="outline"
					size="sm"
					onClick={() => onPageChange(page + 1)}
					disabled={page >= totalPages}
				>
					Next
					<ChevronRight className="size-3.5" />
				</Button>
			</div>
		</div>
	);
}
