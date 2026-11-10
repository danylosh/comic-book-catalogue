import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@comic-book-catalogue/ui/components/select";
import { cn } from "@comic-book-catalogue/ui/lib/utils";

type Option<T extends string> = {
	value: T;
	label: string;
	disabled?: boolean;
};

type FilterSelectProps<T extends string> = {
	value: T;
	onValueChange: (value: T) => void;
	options: Option<T>[];
	placeholder?: string;
	className?: string;
	id?: string;
	disabled?: boolean;
	"aria-label"?: string;
};

export function FilterSelect<T extends string>({
	value,
	onValueChange,
	options,
	placeholder,
	className,
	id,
	disabled,
	"aria-label": ariaLabel,
}: FilterSelectProps<T>) {
	return (
		<Select
			value={value}
			onValueChange={(nextValue) => onValueChange(nextValue as T)}
			items={options}
			disabled={disabled}
		>
			<SelectTrigger
				id={id}
				aria-label={ariaLabel}
				className={cn("w-full min-w-36", className)}
			>
				<SelectValue placeholder={placeholder} />
			</SelectTrigger>
			<SelectContent>
				{options.map((option) => (
					<SelectItem
						key={option.value}
						value={option.value}
						disabled={option.disabled}
					>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}
