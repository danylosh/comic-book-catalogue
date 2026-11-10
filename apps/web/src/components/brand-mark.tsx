import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { BookOpenText } from "lucide-react";

type BrandMarkProps = {
	className?: string;
	compact?: boolean;
	inverted?: boolean;
};

export function BrandMark({
	className,
	compact = false,
	inverted = false,
}: BrandMarkProps) {
	return (
		<div className={cn("flex items-center gap-2.5", className)}>
			<span className="flex size-9 shrink-0 items-center justify-center bg-amber-500 text-stone-950 shadow-sm">
				<BookOpenText className="size-5" strokeWidth={2.2} />
			</span>
			{!compact && (
				<span className="leading-none">
					<span className="block text-[15px] font-bold tracking-tight">
						ComicVault
					</span>
					<span
						className={cn(
							"mt-1 block font-mono text-[8px] tracking-[0.22em] uppercase",
							inverted ? "text-white/45" : "text-muted-foreground",
						)}
					>
						Inventory OS
					</span>
				</span>
			)}
		</div>
	);
}
