"use client";

import { useState } from "react";
import { Edit2, MapPin, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAddresses } from "@/features/checkout/hooks/use-addresses";
import NewAddressForm from "@/features/checkout/components/new-address-form";
import {
  createAddressService,
  deleteAddressService,
  updateAddressService,
} from "@/shared/services/addresses.service";
import { useToast } from "@/shared/hooks/use-toast";
import { ApiError } from "@/shared/lib/errors/apiError";
import { AuthRequired } from "@/shared/components/auth-required";
import { Button } from "@/shared/ui/button";
import type { Address, AddressInput } from "@/shared/types/api";

const emptyForm: AddressInput = {
  full_name: "",
  phone: "",
  city: "",
  area: "",
  street: "",
  building: "",
  apartment: "",
  notes: "",
};

function validate(input: AddressInput): Partial<AddressInput> {
  const errors: Partial<AddressInput> = {};
  if (!input.full_name?.trim()) errors.full_name = "Full name is required";
  if (!input.phone?.trim()) errors.phone = "Phone is required";
  if (!input.city?.trim()) errors.city = "City is required";
  if (!input.street?.trim()) errors.street = "Street is required";
  return errors;
}

const AddressesPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { addresses, isLoading, isError, refreshAddresses } = useAddresses(
    isAuthenticated
  );
  const toast = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<AddressInput>(emptyForm);
  const [errors, setErrors] = useState<Partial<AddressInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const startCreate = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setErrors({});
    setShowForm(true);
  };

  const startEdit = (address: Address) => {
    setEditingId(address.id);
    setFormData({
      full_name: address.full_name,
      phone: address.phone,
      city: address.city,
      area: address.area ?? "",
      street: address.street,
      building: address.building ?? "",
      apartment: address.apartment ?? "",
      notes: address.notes ?? "",
    });
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const input: AddressInput = {
      full_name: formData.full_name!.trim(),
      phone: formData.phone!.trim(),
      city: formData.city!.trim(),
      street: formData.street!.trim(),
      area: formData.area?.trim() || undefined,
      building: formData.building?.trim() || undefined,
      apartment: formData.apartment?.trim() || undefined,
      notes: formData.notes?.trim() || undefined,
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateAddressService(editingId, input);
        toast.success("Address updated");
      } else {
        await createAddressService(input);
        toast.success("Address saved");
      }
      await refreshAddresses();
      setShowForm(false);
      setEditingId(null);
      setFormData(emptyForm);
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not save address"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (addressId: string) => {
    if (!window.confirm("Delete this address?")) return;
    setDeletingId(addressId);
    try {
      await deleteAddressService(addressId);
      toast.success("Address deleted");
      await refreshAddresses();
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : "Could not delete address"
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2" aria-label="Loading addresses">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="h-40 animate-pulse rounded-xl bg-secondary" />
        ))}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AuthRequired
        icon={MapPin}
        title="Sign in to manage addresses"
        description="Saved addresses are private to your account and speed up checkout."
        redirect="/account/addresses"
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Addresses</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Manage the delivery addresses saved to your account.
          </p>
        </div>
        {!showForm && (
          <Button type="button" onClick={startCreate}>
            <Plus aria-hidden="true" />
            Add address
          </Button>
        )}
      </div>

      <div className="mt-6">
        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-label="Loading addresses">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="h-44 animate-pulse rounded-xl bg-secondary" />
            ))}
          </div>
        )}

        {!isLoading && isError && (
          <div className="flex flex-col items-center rounded-xl border border-destructive/25 bg-danger-soft px-6 py-12 text-center">
            <p className="text-sm text-destructive">
              Could not load your addresses. Please try again.
            </p>
            <Button variant="outline" className="mt-5" onClick={() => void refreshAddresses()}>
              Try again
            </Button>
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-6 rounded-xl border border-border bg-card p-5 sm:p-6 lg:p-8"
          >
            <h2 className="text-lg font-semibold tracking-tight">
              {editingId ? "Edit address" : "New address"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fields marked optional can be left blank.
            </p>
            <div className="mt-6">
              <NewAddressForm
                formData={formData}
                errors={errors}
                onFormChange={handleChange}
                idPrefix="account-address"
              />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving…" : editingId ? "Update address" : "Save address"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
              >
                Cancel
              </Button>
            </div>
          </form>
        )}

        {!isLoading && !isError && addresses.length === 0 && !showForm && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
              <MapPin aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">No saved addresses</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Add an address to speed up checkout next time you order.
            </p>
            <Button type="button" className="mt-6" onClick={startCreate}>
              <Plus aria-hidden="true" />
              Add your first address
            </Button>
          </div>
        )}

        {!isLoading && !isError && addresses.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((address) => (
              <article
                key={address.id}
                className="flex flex-col rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                      {address.full_name}
                    </p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {address.phone}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-0.5">
                    <button
                      type="button"
                      onClick={() => startEdit(address)}
                      aria-label={`Edit address for ${address.full_name}`}
                      className="cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Edit2 aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(address.id)}
                      disabled={deletingId === address.id}
                      aria-label={`Delete address for ${address.full_name}`}
                      className="cursor-pointer rounded-md p-2 text-muted-foreground transition-colors hover:bg-danger-soft hover:text-destructive disabled:opacity-50"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </div>
                </div>

                <address className="mt-4 text-sm not-italic leading-relaxed text-muted-foreground">
                  {address.street}
                  {address.building ? `, ${address.building}` : ""}
                  {address.apartment ? `, ${address.apartment}` : ""}
                  <br />
                  {address.area ? `${address.area}, ` : ""}
                  {address.city}
                </address>

                {address.notes && (
                  <p className="mt-3 text-xs italic text-muted-foreground">
                    “{address.notes}”
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressesPage;
