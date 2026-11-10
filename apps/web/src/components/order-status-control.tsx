import { Button } from "@comic-book-catalogue/ui/components/button";
import { cn } from "@comic-book-catalogue/ui/lib/utils";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import type { Order, OrderStatus } from "@/lib/constants";
import { ORDER_STATUSES } from "@/lib/constants";
import { getErrorMessage } from "@/lib/format";
import { useUpdateOrderStatus } from "@/lib/queries";

type OrderStatusControlProps = {
	order: Order;
	className?: string;
};

export function OrderStatusControl({
	order,
	className,
}: OrderStatusControlProps) {
	const updateStatus = useUpdateOrderStatus();

	const handleChange = (status: OrderStatus) => {
		if (status === order.status) {
			return;
		}

		updateStatus.mutate(
			{ id: order.id, status },
			{
				onSuccess: () =>
					toast.success(
						`Order #${order.orderNumber} marked as ${status.toLowerCase()}.`,
					),
				onError: (error) => toast.error(getErrorMessage(error)),
			},
		);
	};

	return (
		<div className={cn("flex flex-wrap gap-1.5", className)}>
			{ORDER_STATUSES.map((status) => {
				const isActive = order.status === status.value;

				return (
					<Button
						key={status.value}
						variant={isActive ? "default" : "outline"}
						size="sm"
						onClick={() => handleChange(status.value)}
						disabled={updateStatus.isPending || isActive}
						aria-pressed={isActive}
					>
						{updateStatus.isPending &&
							updateStatus.variables?.status === status.value && (
								<Loader2 className="size-3 animate-spin" />
							)}
						{status.label}
					</Button>
				);
			})}
		</div>
	);
}
