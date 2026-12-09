import { useCallback, useEffect, useState } from "react";
import { TruckIcon } from "lucide-react";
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
  PLACED: "bg-blue-100 text-blue-800",
  CONFIRMED: "bg-amber-100 text-amber-800",
  PACKED: "bg-cyan-100 text-cyan-800",
  PICKED_UP: "bg-indigo-100 text-indigo-800",
  OUT_FOR_DELIVERY: "bg-purple-100 text-purple-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
};

const getErrorMessage = (error: any, fallback: string) =>
  error?.response?.data?.message || fallback;

export default function AdminOrders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);

  const [loading, setLoading] = useState(true);
  const [assignModal, setAssignModal] = useState<number | string | null>(null);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [updatingOrder, setUpdatingOrder] = useState<number | string | null>(
    null,
  );

  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.get("/api/admin/orders");

      const data = response.data?.data ?? response.data;

      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Admin orders error:", error);
      toast.error(getErrorMessage(error, "Failed to load orders"));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPartners = useCallback(async () => {
    try {
      // Confirm this endpoint against your DeliveryPartnerController.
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

  const handleStatusChange = async (id: number | string, newStatus: string) => {
    setUpdatingOrder(id);

    try {
      // Backend expects @RequestBody StatusRequest.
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
      // Matches PUT /api/admin/orders/{id}/assign/{partnerId}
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
      <div className="w-full min-w-0 overflow-hidden rounded-xl border border-app-border bg-white shadow-sm sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-app-border px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 sm:text-xl">
              Orders
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Manage customer orders and delivery assignments.
            </p>
          </div>

          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-app-orange">
            {orders.length} Orders
          </span>
        </div>

        {/* Orders table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] whitespace-nowrap text-left text-sm">
            <thead className="bg-app-cream/50 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-6 py-4">Order Details</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Delivery Partner</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-app-border">
              {orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-zinc-500"
                  >
                    <TruckIcon className="mx-auto mb-3 size-8 text-zinc-300" />
                    <p className="font-medium">No orders found</p>
                    <p className="mt-1 text-xs">
                      Customer orders will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const id = order.id ?? order.orderId;
                  const orderId = String(order.orderId ?? order.id);
                  const status = (order.status || "UNKNOWN").toUpperCase();

                  return (
                    <tr
                      key={String(id)}
                      className="transition-colors hover:bg-zinc-50/50"
                    >
                      {/* Order details */}
                      <td className="px-6 py-4">
                        <p className="font-semibold text-zinc-900">
                          #{orderId.slice(-6)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>

                      {/* Customer */}
                      <td className="px-6 py-4">
                        <p className="font-medium text-zinc-900">
                          {order.customerName || "Unknown Customer"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {order.customerEmail ||
                            order.user?.email ||
                            "No email"}
                        </p>
                      </td>

                      {/* Total */}
                      <td className="px-6 py-4 font-semibold text-zinc-900">
                        {formatCurrency(order.total)}
                      </td>

                      {/* Delivery partner */}
                      <td className="px-6 py-4">
                        {order.deliveryPartner ? (
                          <div className="flex items-center gap-2">
                            <div className="flex size-8 items-center justify-center rounded-full bg-app-green">
                              <span className="text-xs font-semibold text-white">
                                {order.deliveryPartner.name
                                  ?.charAt(0)
                                  .toUpperCase()}
                              </span>
                            </div>

                            <div>
                              <p className="text-xs font-medium text-zinc-900">
                                {order.deliveryPartner.name}
                              </p>
                              <p className="text-[10px] text-zinc-500">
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
                            className="flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
                          >
                            <TruckIcon className="size-3" />
                            Assign
                          </button>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <select
                          value={status}
                          disabled={updatingOrder === id}
                          onChange={(e) =>
                            handleStatusChange(id, e.target.value)
                          }
                          className={`cursor-pointer rounded-lg border-r-8 border-transparent px-3 py-1.5 text-xs font-semibold leading-tight outline-none disabled:cursor-wait disabled:opacity-60 ${
                            statusColors[status] || "bg-zinc-100 text-zinc-800"
                          }`}
                        >
                          {!statusOptions.includes(status) && (
                            <option value={status}>{status}</option>
                          )}

                          {statusOptions.map((option) => (
                            <option key={option} value={option}>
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

        <div className="border-t border-app-border px-4 py-2 text-center text-[11px] text-zinc-400 sm:hidden">
          Swipe horizontally to view all order details
        </div>
      </div>

      {/* Assign delivery partner modal */}
      {assignModal !== null && (
        <>
          <div
            className="fixed inset-0 z-50 bg-app-cream/80 backdrop-blur-sm"
            onClick={closeAssignModal}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm animate-fade-in rounded-2xl bg-white p-5 shadow-xl sm:p-6">
              <div className="mb-5">
                <h3 className="text-lg font-semibold text-app-green">
                  Assign Delivery Partner
                </h3>
                <p className="mt-1 text-xs text-zinc-500">
                  Select a delivery partner for order #
                  {String(assignModal).slice(-6)}.
                </p>
              </div>

              {partners.length === 0 ? (
                <p className="mb-5 rounded-xl bg-orange-50 p-3 text-sm text-zinc-600">
                  No delivery partners available. Please onboard a partner
                  first.
                </p>
              ) : (
                <div className="mb-5 max-h-60 space-y-2 overflow-y-auto">
                  {partners.map((partner) => (
                    <label
                      key={partner.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors ${
                        selectedPartner === String(partner.id)
                          ? "border-app-green bg-app-green/5"
                          : "border-app-border hover:bg-app-cream"
                      }`}
                    >
                      <input
                        type="radio"
                        name="partner"
                        value={partner.id}
                        checked={selectedPartner === String(partner.id)}
                        onChange={() => setSelectedPartner(String(partner.id))}
                        className="accent-app-green"
                      />

                      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-app-green">
                        <span className="text-xs font-semibold text-white">
                          {partner.name?.charAt(0).toUpperCase()}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900">
                          {partner.name}
                        </p>
                        <p className="truncate text-xs text-zinc-500">
                          {partner.vehicleType} • {partner.phone}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  disabled={assigning}
                  className="flex-1 rounded-xl bg-zinc-100 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-200 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAssign}
                  disabled={
                    !selectedPartner || assigning || partners.length === 0
                  }
                  className="flex-1 rounded-xl bg-app-green py-2.5 text-sm font-medium text-white transition-colors hover:bg-app-green-light disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? "Assigning..." : "Assign"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
