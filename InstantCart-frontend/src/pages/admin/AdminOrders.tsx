import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2Icon,
  ClockIcon,
  Loader2Icon,
  RefreshCwIcon,
  SearchIcon,
  ShoppingBagIcon,
  TruckIcon,
  UserPlusIcon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import type { DeliveryPartner } from "../../types";
import Loading from "../../components/Loading";
import api from "../../config/api";

interface AdminOrder {
  id: number;
  orderId: number | string;
  customerName?: string;
  user?: {
    email?: string;
  };
  customerEmail?: string;
  total: number;
  status: string;
  createdAt: string;
  deliveryPartner?: {
    id: number | string;
    name: string;
    phone: string;
  } | null;
}

const statusOptions = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "PICKED_UP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

const statusColors: Record<string, string> = {
  PLACED: "bg-sky-50/80 text-sky-600 ring-1 ring-sky-100",
  CONFIRMED: "bg-amber-50/80 text-amber-600 ring-1 ring-amber-100",
  PACKED: "bg-cyan-50/80 text-cyan-600 ring-1 ring-cyan-100",
  PICKED_UP: "bg-indigo-50/80 text-indigo-600 ring-1 ring-indigo-100",
  OUT_FOR_DELIVERY: "bg-purple-50/80 text-purple-600 ring-1 ring-purple-100",
  DELIVERED: "bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100",
  CANCELLED: "bg-rose-50/80 text-rose-600 ring-1 ring-rose-100",
};

const getErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || fallback;

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [assignModal, setAssignModal] = useState<number | string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState<number | string | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const fetchOrders = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await api.get("/api/admin/orders");
      const data = response.data?.data ?? response.data;
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Admin orders error:", error);
      toast.error(getErrorMessage(error, "Failed to load orders"));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchPartners = useCallback(async () => {
    try {
      const response = await api.get("/api/admin/delivery-partners");
      const data = response.data?.data ?? response.data;
      setPartners(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Delivery partners error:", error);
      toast.error(getErrorMessage(error, "Failed to load delivery partners"));
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    fetchPartners();
  }, [fetchOrders, fetchPartners]);

  useEffect(() => {
    if (assignModal === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !assigning) {
        setAssignModal(null);
        setSelectedPartner("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [assignModal, assigning]);

  const stats = useMemo(() => {
    const delivered = orders.filter(
      (o) => (o.status || "").toUpperCase() === "DELIVERED",
    ).length;
    const active = orders.filter((o) => {
      const s = (o.status || "").toUpperCase();
      return s !== "DELIVERED" && s !== "CANCELLED";
    }).length;
    const unassigned = orders.filter(
      (o) =>
        !o.deliveryPartner &&
        (o.status || "").toUpperCase() !== "CANCELLED" &&
        (o.status || "").toUpperCase() !== "DELIVERED",
    ).length;

    return { total: orders.length, active, delivered, unassigned };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const orderStatus = (order.status || "UNKNOWN").toUpperCase();
      const matchesStatus =
        statusFilter === "ALL" || orderStatus === statusFilter;

      const orderIdStr = String(order.orderId ?? order.id).toLowerCase();
      const email = (
        order.customerEmail ||
        order.user?.email ||
        ""
      ).toLowerCase();

      const matchesSearch =
        !q ||
        orderIdStr.includes(q) ||
        (order.customerName || "").toLowerCase().includes(q) ||
        email.includes(q) ||
        (order.deliveryPartner?.name || "").toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = async (id: number | string, newStatus: string) => {
    setUpdatingOrder(id);

    try {
      await api.put(`/api/admin/orders/${id}/status`, {
        status: newStatus,
      });

      toast.success("Order status updated successfully");
      await fetchOrders();
    } catch (error) {
      console.error("Order status update error:", error);
      toast.error(getErrorMessage(error, "Failed to update order status"));
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleAssign = async () => {
    if (assignModal === null || !selectedPartner) {
      toast.error("Please select a delivery partner");
      return;
    }

    setAssigning(true);

    try {
      await api.put(
        `/api/admin/orders/${assignModal}/assign/${selectedPartner}`,
      );

      toast.success("Delivery partner assigned successfully");
      setAssignModal(null);
      setSelectedPartner("");
      await fetchOrders();
    } catch (error) {
      console.error("Assign partner error:", error);
      toast.error(getErrorMessage(error, "Failed to assign delivery partner"));
    } finally {
      setAssigning(false);
    }
  };

  const closeAssignModal = () => {
    if (assigning) return;
    setAssignModal(null);
    setSelectedPartner("");
  };

  const formatDate = (date: string) => {
    if (!date) return "—";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(Number(amount) || 0);

  if (loading) return <Loading />;

  return (
    <>
      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
              Orders
            </h1>
            <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
              Track customer orders, update fulfillment statuses, and assign
              riders.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchOrders(true)}
            disabled={refreshing}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200/70 bg-white px-4 py-2 text-xs font-medium text-zinc-600 transition-all duration-200 hover:border-zinc-300/80 hover:bg-zinc-50 active:scale-95 disabled:opacity-50 sm:text-sm"
          >
            <RefreshCwIcon
              className={`size-3.5 stroke-[1.75] ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-4 xl:grid-cols-4">
          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-emerald-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">Total Orders</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.total}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
              <ShoppingBagIcon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-orange-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">In Progress</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.active}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-orange-50/80 text-orange-500 ring-1 ring-orange-100/70">
              <ClockIcon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-teal-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">Delivered</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.delivered}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50/80 text-teal-600 ring-1 ring-teal-100/70">
              <CheckCircle2Icon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-zinc-300/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">Unassigned</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.unassigned}
              </p>
            </div>
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500 ring-1 ring-zinc-200/70">
              <TruckIcon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 stroke-[1.75] text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by order #, customer, email or rider..."
              className="h-10 w-full rounded-full border border-zinc-200/70 bg-white pl-10 pr-4 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-500/5"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:pb-0">
            {["ALL", ...statusOptions].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                  statusFilter === status
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                    : "border border-zinc-200/60 bg-white text-zinc-500 hover:border-zinc-300/80 hover:text-zinc-700"
                }`}
              >
                {status === "ALL" ? "All" : status.replaceAll("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-zinc-200/60 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-4 sm:px-6">
            <p className="text-sm font-medium text-zinc-800">
              Order List
              <span className="ml-2 rounded-full bg-orange-50/80 px-2.5 py-0.5 text-xs font-medium text-orange-600">
                {filteredOrders.length}
              </span>
            </p>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[850px] whitespace-nowrap text-left text-sm">
              <thead className="bg-zinc-50/70 text-xs font-medium text-zinc-400">
                <tr>
                  <th className="px-6 py-3.5">Order Details</th>
                  <th className="px-6 py-3.5">Customer</th>
                  <th className="px-6 py-3.5">Total</th>
                  <th className="px-6 py-3.5">Delivery Partner</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-14 text-center text-zinc-400"
                    >
                      <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-300 ring-1 ring-zinc-100">
                        <TruckIcon className="size-6 stroke-[1.5]" />
                      </div>
                      <p className="font-medium text-zinc-700">
                        {orders.length === 0
                          ? "No orders found"
                          : "No matching orders"}
                      </p>
                      <p className="mt-1 text-xs font-normal text-zinc-400">
                        {orders.length === 0
                          ? "Customer orders will appear here."
                          : "Try adjusting your search or status filter."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const id = order.id ?? order.orderId;
                    const orderId = String(order.orderId ?? order.id);
                    const status = (order.status || "UNKNOWN").toUpperCase();

                    return (
                      <tr
                        key={String(id)}
                        className="transition-colors duration-150 hover:bg-zinc-50/60"
                      >
                        <td className="px-6 py-4">
                          <p className="font-mono text-xs font-medium text-zinc-700">
                            #{orderId.slice(-6)}
                          </p>
                          <p className="mt-0.5 text-xs font-normal text-zinc-400">
                            {formatDate(order.createdAt)}
                          </p>
                        </td>

                        <td className="px-6 py-4">
                          <p className="font-medium text-zinc-700">
                            {order.customerName || "Unknown Customer"}
                          </p>
                          <p className="text-xs font-normal text-zinc-400">
                            {order.customerEmail ||
                              order.user?.email ||
                              "No email"}
                          </p>
                        </td>

                        <td className="px-6 py-4 font-medium text-zinc-700">
                          {formatCurrency(order.total)}
                        </td>

                        <td className="px-6 py-4">
                          {order.deliveryPartner ? (
                            <div className="flex items-center gap-2.5">
                              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100/80">
                                {order.deliveryPartner.name
                                  ?.charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <p className="text-xs font-medium text-zinc-700">
                                  {order.deliveryPartner.name}
                                </p>
                                <p className="text-[11px] font-normal text-zinc-400">
                                  {order.deliveryPartner.phone}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setAssignModal(id);
                                setSelectedPartner("");
                              }}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-orange-50/80 px-3 py-1.5 text-xs font-medium text-orange-600 transition-all duration-200 hover:bg-orange-100/80 active:scale-95"
                            >
                              <UserPlusIcon className="size-3.5 stroke-[1.75]" />
                              Assign Partner
                            </button>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <select
                            value={status}
                            disabled={updatingOrder === id}
                            onChange={(e) =>
                              handleStatusChange(id, e.target.value)
                            }
                            className={`cursor-pointer rounded-full border-r-8 border-transparent px-3 py-1.5 text-xs font-medium leading-tight outline-none transition-all duration-200 disabled:cursor-wait disabled:opacity-60 ${
                              statusColors[status] ||
                              "bg-zinc-100 text-zinc-600"
                            }`}
                          >
                            {!statusOptions.includes(status) && (
                              <option value={status}>{status}</option>
                            )}

                            {statusOptions.map((option) => (
                              <option
                                key={option}
                                value={option}
                                className="bg-white text-zinc-700"
                              >
                                {option.replaceAll("_", " ")}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-zinc-100 px-4 py-2 text-center text-[11px] font-normal text-zinc-400 sm:hidden">
            Swipe horizontally to view all order details
          </div>
        </div>
      </div>

      {assignModal !== null && (
        <>
          <div
            className="fixed inset-0 z-50 bg-zinc-900/20 backdrop-blur-xs"
            onClick={closeAssignModal}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md animate-fade-in rounded-3xl border border-zinc-200/70 bg-white p-6 shadow-xl">
              <div className="mb-5 flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <h3 className="text-lg font-medium text-zinc-800">
                    Assign Delivery Partner
                  </h3>
                  <p className="mt-0.5 text-xs font-normal text-zinc-400">
                    Choose a rider for order #{String(assignModal).slice(-6)}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeAssignModal}
                  disabled={assigning}
                  aria-label="Close modal"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors duration-200 hover:bg-zinc-100 hover:text-zinc-600"
                >
                  <XIcon className="size-4.5 stroke-[1.75]" />
                </button>
              </div>

              {partners.length === 0 ? (
                <div className="mb-6 rounded-2xl bg-orange-50/70 p-4 text-center text-sm font-normal text-zinc-500">
                  No delivery partners available. Please onboard a partner
                  first.
                </div>
              ) : (
                <div className="mb-6 max-h-64 space-y-2 overflow-y-auto pr-1">
                  {partners.map((partner) => {
                    const isSelected = selectedPartner === String(partner.id);
                    return (
                      <label
                        key={partner.id}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-all duration-200 ${
                          isSelected
                            ? "border-emerald-300 bg-emerald-50/50 ring-2 ring-emerald-500/10"
                            : "border-zinc-200/70 hover:border-zinc-300/80 hover:bg-zinc-50/70"
                        }`}
                      >
                        <input
                          type="radio"
                          name="partner"
                          value={partner.id}
                          checked={isSelected}
                          onChange={() =>
                            setSelectedPartner(String(partner.id))
                          }
                          className="accent-emerald-600"
                        />

                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100/80">
                          {partner.name?.charAt(0).toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-700">
                            {partner.name}
                          </p>
                          <p className="truncate text-xs font-normal capitalize text-zinc-400">
                            {partner.vehicleType} • {partner.phone}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  disabled={assigning}
                  className="cursor-pointer rounded-full border border-zinc-200/80 px-5 py-2 text-sm font-medium text-zinc-500 transition-colors duration-200 hover:bg-zinc-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAssign}
                  disabled={
                    !selectedPartner || assigning || partners.length === 0
                  }
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600/90 px-6 py-2 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? (
                    <>
                      <Loader2Icon className="size-4 animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    "Assign Partner"
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
