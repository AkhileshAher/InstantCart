import {
  CheckCircleIcon,
  ClockIcon,
  CreditCardIcon,
  MapPinIcon,
  PackageIcon,
  PhoneIcon,
  TruckIcon,
  XCircleIcon,
} from "lucide-react";
import type { Order } from "../../types";
import { statusColors } from "../../assets/data";

interface DeliveryOrderCardProps {
  order: Order;
  tab: "ACTIVE" | "DELIVERED";
  handleUpdateStatus: (orderId: string, status: string) => void;
  setOtpModal: (orderId: string) => void;
  setCancelModal: (orderId: string) => void;
}

export default function DeliveryOrderCard({
  order,
  tab,
  handleUpdateStatus,
  setOtpModal,
  setCancelModal,
}: DeliveryOrderCardProps) {
  const currency = "₹";
  const orderId = String(order.id ?? "");
  const customer = typeof order.user === "string" ? null : order.user;
  const formattedStatus = String(order.status ?? "").replaceAll("_", " ");
  const itemsCount = Array.isArray(order.items) ? order.items.length : 0;

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] transition-all duration-200 hover:border-[#083D24]/25 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/60 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-xs font-bold text-[#083D24]">
            #{orderId.slice(-6).toUpperCase()}
          </span>

          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              statusColors[order.status] || "bg-zinc-100 text-zinc-600"
            }`}
          >
            {formattedStatus}
          </span>
        </div>

        <span className="text-base font-extrabold text-[#083D24]">
          {currency}
          {Number(order.total ?? 0).toFixed(2)}
        </span>
      </div>

      <div className="space-y-4 px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#083D24] text-sm font-bold text-white shadow-xs">
              {customer?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-zinc-900">
                {customer?.name || "Customer"}
              </p>

              {customer?.phone && (
                <a
                  href={`tel:${customer.phone}`}
                  className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-[#F97316]"
                >
                  <PhoneIcon className="size-3 shrink-0" />
                  <span>{customer.phone}</span>
                </a>
              )}
            </div>
          </div>

          {customer?.phone && (
            <a
              href={`tel:${customer.phone}`}
              aria-label={`Call ${customer.name || "customer"}`}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#F97316] transition-colors hover:bg-[#F97316] hover:text-white"
            >
              <PhoneIcon className="size-4" />
            </a>
          )}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl bg-zinc-50/90 p-3 text-sm text-zinc-600">
          <MapPinIcon className="mt-0.5 size-4 shrink-0 text-[#083D24]" />
          <p className="leading-relaxed">
            {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.zip}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-zinc-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700">
            <PackageIcon className="size-3.5 text-[#083D24]" />
            {itemsCount} item{itemsCount !== 1 ? "s" : ""}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-zinc-700">
            <CreditCardIcon className="size-3.5 text-[#F97316]" />
            {String(order.paymentMethod ?? "").toUpperCase()}
          </span>
        </div>
      </div>

      {tab === "ACTIVE" && (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-zinc-100 bg-zinc-50/40 px-5 py-3.5">
          {order.status === "ASSIGNED" && (
            <button
              type="button"
              onClick={() => handleUpdateStatus(orderId, "OUT_FOR_DELIVERY")}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#083D24] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#0B4F30] active:scale-95 cursor-pointer sm:flex-none"
            >
              <TruckIcon className="size-3.5" />
              Out For Delivery
            </button>
          )}

          {order.status === "OUT_FOR_DELIVERY" && (
            <button
              type="button"
              onClick={() => setOtpModal(orderId)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-all hover:bg-emerald-700 active:scale-95 cursor-pointer sm:flex-none"
            >
              <CheckCircleIcon className="size-3.5" />
              Mark Delivered
            </button>
          )}

          {(order.status === "ASSIGNED" ||
            order.status === "OUT_FOR_DELIVERY") && (
            <button
              type="button"
              onClick={() => setCancelModal(orderId)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95 cursor-pointer"
            >
              <XCircleIcon className="size-3.5" />
              Cancel
            </button>
          )}
        </div>
      )}

      {tab === "DELIVERED" && (
        <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/40 px-5 py-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
            <ClockIcon className="size-3.5 text-zinc-400" />
            {new Date(order.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
            <CheckCircleIcon className="size-3.5" />
            Completed
          </span>
        </div>
      )}
    </article>
  );
}