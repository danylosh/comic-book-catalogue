import { Badge } from "@comic-book-catalogue/ui/components/badge";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import type { LucideIcon } from "lucide-react";

import type { BookCondition, Membership, OrderStatus } from "@/lib/constants";
import {
	BOOK_CONDITION_LABELS,
	CONDITION_STYLES,
	MEMBERSHIP_LABELS,
	MEMBERSHIP_STYLES,
	ORDER_STATUS_LABELS,
	ORDER_STATUS_STYLES,
} from "@/lib/constants";

type BadgeProps = {
	className?: string;
};

export function ConditionBadge({
	condition,
	className,
}: BadgeProps & { condition: BookCondition }) {
	return (
		<Badge
			variant="outline"
			className={cn(CONDITION_STYLES[condition], className)}
		>
			{BOOK_CONDITION_LABELS[condition]}
		</Badge>
	);
}

export function MembershipBadge({
	membership,
	className,
}: BadgeProps & { membership: Membership }) {
	return (
		<Badge
			variant="outline"
			className={cn(MEMBERSHIP_STYLES[membership], className)}
		>
			{membership !== "NONE" && (
				<span className="size-1.5 rounded-full bg-current" />
			)}
			{MEMBERSHIP_LABELS[membership]}
		</Badge>
	);
}

export function OrderStatusBadge({
	status,
	className,
}: BadgeProps & { status: OrderStatus }) {
	return (
		<Badge
			variant="outline"
			className={cn(ORDER_STATUS_STYLES[status], className)}
		>
			<span className="size-1.5 rounded-full bg-current" />
			{ORDER_STATUS_LABELS[status]}
		</Badge>
	);
}

export function IconBadge({
	icon: Icon,
	className,
}: BadgeProps & { icon: LucideIcon }) {
	return (
		<span
			className={cn(
				"border-border bg-muted/40 text-muted-foreground inline-flex size-8 shrink-0 items-center justify-center border",
				className,
			)}
		>
			<Icon className="size-4" />
		</span>
	);
}
