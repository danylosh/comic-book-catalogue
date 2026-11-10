import { Input } from "@comic-book-catalogue/ui/components/input";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { Search, X } from "lucide-react";

type SearchInputProps = {
	value: string;
	onValueChange: (value: string) => void;
	placeholder?: string;
	className?: string;
	id?: string;
};

export function SearchInput({
	value,
	onValueChange,
	placeholder = "Search…",
	className,
	id,
}: SearchInputProps) {
	return (
		<div className={cn("relative w-full", className)}>
			<Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
			<Input
				id={id}
				type="search"
				value={value}
				onChange={(event) => onValueChange(event.target.value)}
				placeholder={placeholder}
				className="pr-8 pl-8"
			/>
			{value && (
				<button
					type="button"
					onClick={() => onValueChange("")}
					className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 flex size-4 -translate-y-1/2 items-center justify-center transition-colors"
					aria-label="Clear search"
				>
					<X className="size-3" />
				</button>
			)}
		</div>
	);
}
