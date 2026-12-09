import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  PackageIcon,
  UsersIcon,
  ShoppingBagIcon,
  AlertTriangleIcon,
  ArrowRightIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Loading from "../../components/Loading";
import { statusColors } from "../../assets/data";
import api from "../../config/api";

interface RecentOrder {
  id: number;
  customerName: string | null;
  customerEmail: string | null;
  itemsCount: number;
  total: number;
  status: string;
  createdAt: string | null;
}

interface DashboardStats {
  totalOrders: number;
  totalUsers: number;
  totalProducts: number;
  outOfStock: number;
  recentOrders: RecentOrder[];
}

const initialStats: DashboardStats = {
  totalOrders: 0,
  totalUsers: 0,
  totalProducts: 0,
  outOfStock: 0,
  recentOrders: [],
};

const safeNumber = (value: unknown): number => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(safeNumber(amount));

const formatDate = (date: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        const response = await api.get("/api/admin/dashboard");
        const payload = response.data?.data ?? response.data;

        if (!payload || typeof payload !== "object") {
          throw new Error("Invalid dashboard response");
        }

        const recentOrders: RecentOrder[] = Array.isArray(payload.recentOrders)
          ? payload.recentOrders.map((order: any) => ({
              id: safeNumber(order.id),
              customerName: order.customerName ?? null,
              customerEmail: order.customerEmail ?? null,
              itemsCount: safeNumber(order.itemsCount),
              total: safeNumber(order.total),
              status: String(order.status ?? "UNKNOWN").toUpperCase(),
              createdAt: order.createdAt ?? null,
            }))
          : [];

        if (isMounted) {
          setStats({
            totalOrders: safeNumber(payload.totalOrders),
            totalUsers: safeNumber(payload.totalUsers),
            totalProducts: safeNumber(payload.totalProducts),
            outOfStock: safeNumber(payload.outOfStock),
            recentOrders,
          });
        }
      } catch (error) {
        console.error("Admin dashboard error:", error);

        if (isMounted) {
          toast.error("Unable to load dashboard data.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: ShoppingBagIcon,
    },
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: UsersIcon,
    },
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: PackageIcon,
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock,
      icon: AlertTriangleIcon,
    },
  ];

  if (loading) return <Loading />;

  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      <div>
        <h1 className="text-xl font-bold text-zinc-900 sm:text-2xl">
          Dashboard
        </h1>
        <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
          Overview of your InstantCart store.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="group flex min-w-0 items-center justify-between gap-2 rounded-xl border border-app-orange/20 bg-white p-3 transition-all duration-200 hover:border-app-orange hover:bg-orange-50/50 sm:gap-3 sm:rounded-2xl sm:p-5"
          >
            <div className="min-w-0">
              <p className="truncate text-xl font-bold text-zinc-900 sm:text-2xl">
                {card.value.toLocaleString("en-IN")}
              </p>
              <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
                {card.label}
              </p>
            </div>

            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-app-orange transition-colors group-hover:bg-app-orange group-hover:text-white sm:size-11 sm:rounded-xl">
              <card.icon className="size-4 sm:size-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="min-w-0 overflow-hidden rounded-xl border border-app-border bg-white sm:rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-app-border px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-zinc-900 sm:text-lg">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
              Latest five orders placed by customers.
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-app-orange transition-colors hover:text-app-orange-dark sm:text-sm"
          >
            View All
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[680px] whitespace-nowrap text-left text-sm">
            <thead className="bg-app-cream/50 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Order ID</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Customer</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Items</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Total</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Status</th>
                <th className="px-4 py-3 sm:px-6 sm:py-4">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-app-border">
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-zinc-500"
                  >
                    <ShoppingBagIcon className="mx-auto mb-3 size-8 text-zinc-300" />
                    <p className="font-medium">No orders yet</p>
                    <p className="mt-1 text-xs">
                      New customer orders will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                stats.recentOrders.map((order) => {
                  const status = order.status.toUpperCase();
                  const color =
                    statusColors[status as keyof typeof statusColors] ??
                    "bg-zinc-100 text-zinc-600";

                  return (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-zinc-50"
                    >
                      <td className="px-4 py-4 font-mono text-xs text-zinc-600 sm:px-6">
                        #{String(order.id).padStart(6, "0")}
                      </td>

                      <td className="px-4 py-4 sm:px-6">
                        <p className="font-medium text-zinc-900">
                          {order.customerName || "Unknown Customer"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {order.customerEmail || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4 text-zinc-600 sm:px-6">
                        {order.itemsCount} items
                      </td>

                      <td className="px-4 py-4 font-semibold text-zinc-900 sm:px-6">
                        {formatCurrency(order.total)}
                      </td>

                      <td className="px-4 py-4 sm:px-6">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}
                        >
                          {status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-zinc-500 sm:px-6">
                        {formatDate(order.createdAt)}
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
    </div>
  );
}
