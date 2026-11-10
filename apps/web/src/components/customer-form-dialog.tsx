import { Button } from "@comic-book-catalogue/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@comic-book-catalogue/ui/components/dialog";
import { Input } from "@comic-book-catalogue/ui/components/input";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { FilterSelect } from "@/components/filter-select";
import { FormField } from "@/components/form-field";
import type { Customer, Membership } from "@/lib/constants";
import { MEMBERSHIPS } from "@/lib/constants";
import { getErrorMessage } from "@/lib/format";
import { useCreateCustomer, useUpdateCustomer } from "@/lib/queries";

type CustomerFormValues = {
	firstName: string;
	lastName: string;
	email: string;
	phoneNumber: string;
	membership: Membership;
};

type FieldErrors = Partial<Record<keyof CustomerFormValues, string>>;

type CustomerFormDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	customer?: Customer;
	onSaved?: (customer: Customer) => void;
};

const getDefaultValues = (customer?: Customer): CustomerFormValues => ({
	firstName: customer?.firstName ?? "",
	lastName: customer?.lastName ?? "",
	email: customer?.email ?? "",
	phoneNumber: customer?.phoneNumber ?? "",
	membership: customer?.membership ?? "NONE",
});

export function CustomerFormDialog({
	open,
	onOpenChange,
	customer,
	onSaved,
}: CustomerFormDialogProps) {
	const [values, setValues] = useState<CustomerFormValues>(() =>
		getDefaultValues(customer),
	);
	const [errors, setErrors] = useState<FieldErrors>({});
	const createCustomer = useCreateCustomer();
	const updateCustomer = useUpdateCustomer();
	const isEditing = Boolean(customer);
	const isPending = createCustomer.isPending || updateCustomer.isPending;

	useEffect(() => {
		if (open) {
			setValues(getDefaultValues(customer));
			setErrors({});
		}
	}, [open, customer]);

	const updateField = <Key extends keyof CustomerFormValues>(
		key: Key,
		value: CustomerFormValues[Key],
	) => {
		setValues((current) => ({ ...current, [key]: value }));
		setErrors((current) => ({ ...current, [key]: undefined }));
	};

	const validate = () => {
		const nextErrors: FieldErrors = {};

		if (!values.firstName.trim()) {
			nextErrors.firstName = "First name is required.";
		}
		if (!values.lastName.trim()) {
			nextErrors.lastName = "Last name is required.";
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
			nextErrors.email = "Enter a valid email address.";
		}
		if (values.phoneNumber.trim().length < 5) {
			nextErrors.phoneNumber = "Enter a valid phone number.";
		}

		setErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	};

	const handleSubmit = () => {
		if (!validate()) {
			return;
		}

		const input = {
			firstName: values.firstName.trim(),
			lastName: values.lastName.trim(),
			email: values.email.trim().toLowerCase(),
			phoneNumber: values.phoneNumber.trim(),
			membership: values.membership,
		};

		if (customer) {
			updateCustomer.mutate(
				{ id: customer.id, input },
				{
					onSuccess: (updatedCustomer) => {
						toast.success("Customer updated.");
						onOpenChange(false);
						onSaved?.(updatedCustomer);
					},
					onError: (error) => toast.error(getErrorMessage(error)),
				},
			);
		} else {
			createCustomer.mutate(input, {
				onSuccess: (createdCustomer) => {
					toast.success("Customer added.");
					onOpenChange(false);
					onSaved?.(createdCustomer);
				},
				onError: (error) => toast.error(getErrorMessage(error)),
			});
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>
						{isEditing ? "Edit customer" : "Add customer"}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? "Keep contact details and membership status up to date."
							: "Add a new member to the clientele. Email addresses must be unique."}
					</DialogDescription>
				</DialogHeader>

				<div className="grid gap-4 sm:grid-cols-2">
					<FormField
						label="First name"
						htmlFor="customer-first-name"
						error={errors.firstName}
					>
						<Input
							id="customer-first-name"
							value={values.firstName}
							onChange={(event) => updateField("firstName", event.target.value)}
							placeholder="Alice"
						/>
					</FormField>

					<FormField
						label="Last name"
						htmlFor="customer-last-name"
						error={errors.lastName}
					>
						<Input
							id="customer-last-name"
							value={values.lastName}
							onChange={(event) => updateField("lastName", event.target.value)}
							placeholder="Johnson"
						/>
					</FormField>

					<FormField
						label="Email"
						htmlFor="customer-email"
						error={errors.email}
						className="sm:col-span-2"
					>
						<Input
							id="customer-email"
							type="email"
							value={values.email}
							onChange={(event) => updateField("email", event.target.value)}
							placeholder="alice@example.com"
						/>
					</FormField>

					<FormField
						label="Phone number"
						htmlFor="customer-phone"
						error={errors.phoneNumber}
					>
						<Input
							id="customer-phone"
							type="tel"
							value={values.phoneNumber}
							onChange={(event) =>
								updateField("phoneNumber", event.target.value)
							}
							placeholder="+1 555 0101"
						/>
					</FormField>

					<FormField label="Membership" htmlFor="customer-membership">
						<FilterSelect
							id="customer-membership"
							value={values.membership}
							onValueChange={(value) =>
								updateField("membership", value as Membership)
							}
							options={MEMBERSHIPS}
						/>
					</FormField>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isPending}
					>
						Cancel
					</Button>
					<Button onClick={handleSubmit} disabled={isPending}>
						{isPending && <Loader2 className="size-3.5 animate-spin" />}
						{isEditing ? "Save changes" : "Add customer"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
