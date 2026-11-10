import { cn } from "@comic-book-catalogue/ui/lib/utils";

import { getBookInitials } from "@/lib/format";

const palettes = [
	["#f59e0b", "#b45309"],
	["#ef4444", "#991b1b"],
	["#06b6d4", "#0e7490"],
	["#8b5cf6", "#5b21b6"],
	["#10b981", "#047857"],
	["#3b82f6", "#1d4ed8"],
	["#ec4899", "#9d174d"],
	["#f97316", "#9a3412"],
];

function getPalette(title: string) {
	let hash = 0;

	for (let index = 0; index < title.length; index += 1) {
		hash = title.charCodeAt(index) + ((hash << 5) - hash);
	}

	return palettes[Math.abs(hash) % palettes.length];
}

const sizes = {
	sm: "w-9 text-[9px]",
	md: "w-14 text-sm",
	lg: "w-48 text-4xl",
};

type BookCoverProps = {
	title: string;
	author?: string;
	size?: keyof typeof sizes;
	className?: string;
};

export function BookCover({
	title,
	author,
	size = "sm",
	className,
}: BookCoverProps) {
	const [from, to] = getPalette(title);

	return (
		<div
			aria-hidden="true"
			className={cn(
				"relative aspect-[2/3] shrink-0 overflow-hidden border border-black/20 shadow-sm",
				sizes[size],
				className,
			)}
			style={{
				backgroundImage: `linear-gradient(145deg, ${from}, ${to})`,
			}}
		>
			<div className="absolute inset-1 border border-white/25" />
			<div className="absolute inset-x-1 top-3 h-px bg-white/30" />
			<div className="absolute inset-x-1 bottom-3 h-px bg-white/30" />
			<span className="absolute top-1.5 left-2 font-mono text-[5px] tracking-[0.18em] text-white/70">
				COMIC VAULT
			</span>
			<div className="flex h-full items-center justify-center px-2">
				<span
					className={cn(
						"text-center leading-none font-black tracking-tight text-white drop-shadow-sm",
						size === "lg" && "mt-20 text-6xl",
					)}
				>
					{getBookInitials(title) || title.charAt(0)}
				</span>
			</div>
			{size === "lg" && (
				<div className="absolute inset-x-5 bottom-10 text-center">
					<p className="line-clamp-3 text-sm leading-tight font-semibold text-white/95">
						{title}
					</p>
					{author && <p className="mt-2 text-[10px] text-white/70">{author}</p>}
				</div>
			)}
			<div className="absolute inset-x-1 bottom-1 flex items-center justify-between px-1">
				<span className="font-mono text-[5px] tracking-widest text-white/60">
					SECOND HAND
				</span>
				<span className="font-mono text-[5px] tracking-widest text-white/60">
					#01
				</span>
			</div>
		</div>
	);
}
