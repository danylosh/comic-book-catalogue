import { Button } from "@comic-book-catalogue/ui/components/button";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
	BookOpenText,
	LayoutDashboard,
	LogOut,
	type LucideIcon,
	ReceiptText,
	Users,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { getInitials } from "@/lib/format";

import { BrandMark } from "./brand-mark";

type NavItem = {
	to: "/dashboard" | "/catalogue" | "/customers" | "/orders";
	label: string;
	icon: LucideIcon;
};

export const NAV_ITEMS: NavItem[] = [
	{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
	{ to: "/catalogue", label: "Catalogue", icon: BookOpenText },
	{ to: "/customers", label: "Customers", icon: Users },
	{ to: "/orders", label: "Orders", icon: ReceiptText },
];

export function AppSidebar() {
	const { data: session } = authClient.useSession();
	const navigate = useNavigate();
	const router = useRouter();
	const user = session?.user;

	const handleSignOut = () => {
		authClient.signOut({
			fetchOptions: {
				onSuccess: async () => {
					await router.invalidate();
					await navigate({ to: "/login" });
					toast.success("Signed out");
				},
				onError: (error) => {
					toast.error(error.error.message || "Could not sign out");
				},
			},
		});
	};

	return (
		<aside className="border-border bg-card fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r lg:flex">
			<div className="border-border flex h-16 items-center border-b px-5">
				<BrandMark />
			</div>

			<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-3">
				<div className="space-y-1">
					<p className="text-muted-foreground px-2.5 pt-2 pb-1 font-mono text-[9px] font-medium tracking-[0.2em] uppercase">
						Workspace
					</p>
					{NAV_ITEMS.map((item) => (
						<Link
							key={item.to}
							to={item.to}
							activeOptions={{ exact: item.to === "/dashboard" }}
							className={cn(
								"group text-muted-foreground flex items-center gap-2.5 px-2.5 py-2 text-sm font-medium transition-colors",
								"hover:bg-muted hover:text-foreground",
								"data-[status=active]:bg-foreground data-[status=active]:text-background",
							)}
						>
							<item.icon className="size-4 shrink-0" />
							{item.label}
							<span className="ml-auto font-mono text-[9px] opacity-0 transition-opacity group-data-[status=active]:opacity-60">
								●
							</span>
						</Link>
					))}
				</div>

				<div className="mt-auto space-y-3">
					<div className="border border-amber-500/20 bg-amber-500/5 p-3">
						<p className="font-mono text-[9px] tracking-[0.18em] text-amber-700 uppercase dark:text-amber-300">
							Tip of the day
						</p>
						<p className="text-muted-foreground mt-1.5 text-xs leading-relaxed">
							Use condition filters to surface high-grade issues before they
							reach the front rack.
						</p>
					</div>

					<div className="border-border border-t pt-3">
						<div className="flex items-center gap-2.5 px-1">
							<span className="bg-foreground text-background flex size-8 shrink-0 items-center justify-center text-[11px] font-semibold">
								{user ? getInitials(user.name) : "CV"}
							</span>
							<div className="min-w-0 flex-1">
								<p className="truncate text-xs font-medium">
									{user?.name ?? "Store team"}
								</p>
								<p className="text-muted-foreground truncate text-[10px]">
									{user?.email ?? "Signed in"}
								</p>
							</div>
							<Button
								variant="ghost"
								size="icon-sm"
								onClick={handleSignOut}
								aria-label="Sign out"
								title="Sign out"
							>
								<LogOut className="size-3.5" />
							</Button>
						</div>
					</div>
				</div>
			</div>
		</aside>
	);
}
