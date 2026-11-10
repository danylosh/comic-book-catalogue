import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { Link, Outlet } from "@tanstack/react-router";

import { AppSidebar, NAV_ITEMS } from "./app-sidebar";
import { BrandMark } from "./brand-mark";
import { ModeToggle } from "./mode-toggle";
import UserMenu from "./user-menu";

export function AppShell() {
	return (
		<div className="bg-muted/20 min-h-svh">
			<AppSidebar />

			<div className="flex min-h-svh flex-col lg:pl-64">
				<header className="border-border bg-background/90 sticky top-0 z-30 border-b backdrop-blur">
					<div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
						<div className="flex items-center gap-3 lg:hidden">
							<BrandMark compact />
							<div>
								<p className="text-xs leading-none font-semibold">ComicVault</p>
								<p className="text-muted-foreground mt-1 font-mono text-[8px] tracking-[0.18em] uppercase">
									Inventory OS
								</p>
							</div>
						</div>

						<div className="text-muted-foreground hidden items-center gap-2 text-xs lg:flex">
							<span className="size-1.5 rounded-full bg-emerald-500" />
							Store operations
							<span className="text-border">/</span>
							<span>Workspace online</span>
						</div>

						<div className="flex items-center gap-1.5">
							<ModeToggle />
							<UserMenu />
						</div>
					</div>

					<nav className="border-border flex gap-1 overflow-x-auto border-t px-2 py-1.5 lg:hidden">
						{NAV_ITEMS.map((item) => (
							<Link
								key={item.to}
								to={item.to}
								activeOptions={{ exact: item.to === "/dashboard" }}
								className={cn(
									"text-muted-foreground hover:bg-muted hover:text-foreground flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors",
									"data-[status=active]:bg-foreground data-[status=active]:text-background",
								)}
							>
								<item.icon className="size-3.5" />
								{item.label}
							</Link>
						))}
					</nav>
				</header>

				<main className="mx-auto w-full max-w-[1400px] flex-1 p-4 sm:p-6 lg:p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
