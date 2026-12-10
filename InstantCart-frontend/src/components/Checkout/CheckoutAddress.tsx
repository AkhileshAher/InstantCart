import {
  CheckCircle2Icon,
  ChevronRightIcon,
  MapPinIcon,
  PlusIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Address } from "../../types";

interface CheckoutAddressProps {
  address: Address[];
  setAddress: (address: Address) => void;
  setStep: (step: string) => void;
  selectedAddress: Address | null;
}

export default function CheckoutAddress({
  address,
  setAddress,
  setStep,
  selectedAddress,
}: CheckoutAddressProps) {
  const handleContinue = () => {
    if (!selectedAddress?.id) {
      return;
    }

    setStep("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="animate-fade-in rounded-2xl border border-zinc-200/60 bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
            <MapPinIcon className="size-4.5 stroke-[1.75]" />
          </div>
          <div>
            <h2 className="text-base font-medium text-zinc-800 sm:text-lg">
              Delivery Address
            </h2>
            <p className="text-xs font-normal text-zinc-400">
              Choose where you would like your order delivered.
            </p>
          </div>
        </div>

        <Link
          to="/addresses"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-200/70 bg-white px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition-all duration-200 hover:border-emerald-200 hover:bg-emerald-50/60 hover:text-emerald-700"
        >
          <PlusIcon className="size-3.5 stroke-[1.75]" />
          Add New
        </Link>
      </div>

      {address.length > 0 ? (
        <div className="mb-6">
          <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-zinc-400">
            Saved Addresses
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {address.map((addr) => {
              const isSelected = selectedAddress?.id === addr.id;

              return (
                <button
                  type="button"
                  key={addr.id}
                  onClick={() => setAddress(addr)}
                  className={`group flex w-full cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-emerald-300 bg-emerald-50/40 ring-2 ring-emerald-500/10"
                      : "border-zinc-200/70 bg-white hover:border-zinc-300/80 hover:bg-zinc-50/60"
                  }`}
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <MapPinIcon
                          className={`size-4 shrink-0 stroke-[1.75] ${
                            isSelected ? "text-emerald-600" : "text-zinc-400"
                          }`}
                        />
                        <span className="truncate text-sm font-medium text-zinc-800">
                          {addr.label}
                        </span>
                      </div>

                      {addr.isDefault && (
                        <span className="shrink-0 rounded-full bg-orange-50/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-orange-500 ring-1 ring-orange-100/70">
                          Default
                        </span>
                      )}
                    </div>

                    <p className="break-words text-sm font-normal leading-relaxed text-zinc-600">
                      {addr.address}
                    </p>

                    <p className="mt-1 text-xs font-normal text-zinc-400">
                      {addr.city}, {addr.state} {addr.zip}
                    </p>
                  </div>

                  {isSelected && (
                    <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                      <CheckCircle2Icon className="size-3.5 stroke-[1.75]" />
                      Selected for delivery
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mb-6 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-10 text-center">
          <div className="mx-auto mb-3 flex size-11 items-center justify-center rounded-2xl bg-white text-zinc-300 ring-1 ring-zinc-100">
            <MapPinIcon className="size-5 stroke-[1.5]" />
          </div>

          <p className="text-sm font-medium text-zinc-700">
            No saved addresses found
          </p>

          <p className="mt-1 text-xs font-normal text-zinc-400">
            Add a delivery address to continue with checkout.
          </p>

          <Link
            to="/addresses"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70 transition-all duration-200 hover:bg-emerald-100/70"
          >
            <PlusIcon className="size-3.5 stroke-[1.75]" />
            Add New Address
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-5">
        <Link
          to="/addresses"
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-zinc-200/80 bg-white px-5 py-2.5 text-sm font-medium text-zinc-600 transition-all duration-200 hover:border-zinc-300 hover:bg-zinc-50"
        >
          <PlusIcon className="size-4 stroke-[1.75]" />
          Add New Address
        </Link>

        <button
          type="button"
          onClick={handleContinue}
          disabled={!selectedAddress?.id}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-emerald-600/90 px-6 py-2.5 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Continue to Payment
          <ChevronRightIcon className="size-4 stroke-[1.75]" />
        </button>
      </div>
    </div>
  );
}
