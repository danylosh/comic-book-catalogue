import { cn } from "@comic-book-catalogue/ui/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type StatCardProps = {
	label: string;
	value: ReactNode;
	hint?: ReactNode;
	icon: LucideIcon;
	accent?: "amber" | "sky" | "emerald" | "violet" | "rose";
	className?: string;
};

const accentStyles = {
	amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
	sky: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
	emerald: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
	violet: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
	rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function StatCard({
	label,
	value,
	hint,
	icon: Icon,
	accent = "amber",
	className,
}: StatCardProps) {
	return (
		<div
			className={cn(
				"border-border bg-card flex flex-col justify-between gap-6 border p-4 shadow-xs",
				className,
			)}
		>
			<div className="flex items-start justify-between gap-3">
				<p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
					{label}
				</p>
				<span
					className={cn(
						"flex size-8 items-center justify-center",
						accentStyles[accent],
					)}
				>
					<Icon className="size-4" />
				</span>
			</div>
			<div className="space-y-1">
				<p className="text-2xl font-semibold tracking-tight tabular-nums">
					{value}
				</p>
				{hint && <p className="text-muted-foreground text-xs">{hint}</p>}
			</div>
		</div>
	);
}
