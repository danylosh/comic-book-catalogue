import { Toaster } from "@comic-book-catalogue/ui/components/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Link,
	Outlet,
} from "@tanstack/react-router";
import { useState } from "react";

import { ThemeProvider } from "@/components/theme-provider";

import "../index.css";

export type RouterAppContext = Record<string, never>;

export const Route = createRootRouteWithContext<RouterAppContext>()({
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	head: () => ({
		meta: [
			{
				title: "ComicVault — Store Operations",
			},
			{
				name: "description",
				content:
					"Catalogue, customer and order management for a second-hand comic book store.",
			},
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg",
			},
		],
	}),
});

function RootComponent() {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: 15_000,
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			<HeadContent />
			<ThemeProvider
				attribute="class"
				defaultTheme="light"
				disableTransitionOnChange
				storageKey="vite-ui-theme"
			>
				<Outlet />
				<Toaster richColors />
			</ThemeProvider>
		</QueryClientProvider>
	);
}

function NotFoundComponent() {
	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center">
			<p className="text-muted-foreground font-mono text-xs tracking-[0.25em] uppercase">
				404 — Missing issue
			</p>
			<h1 className="text-3xl font-semibold tracking-tight">
				This page is not in the catalogue.
			</h1>
			<p className="text-muted-foreground max-w-md text-sm">
				The address may be mistyped, or the record was removed from the store.
			</p>
			<Link
				to="/dashboard"
				className="border-border bg-primary text-primary-foreground mt-2 border px-3 py-2 text-xs font-medium"
			>
				Back to dashboard
			</Link>
		</div>
	);
}
