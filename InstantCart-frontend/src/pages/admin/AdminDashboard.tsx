import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  BarChart3Icon,
  CheckCircle2Icon,
  IndianRupeeIcon,
  PackageIcon,
  RefreshCwIcon,
  ShoppingBagIcon,
  TrendingUpIcon,
  UsersIcon,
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

const formatCompactCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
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
  const [refreshing, setRefreshing] = useState(false);
  const [hoveredOrderId, setHoveredOrderId] = useState<number | null>(null);

  const fetchDashboard = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);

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

      setStats({
        totalOrders: safeNumber(payload.totalOrders),
        totalUsers: safeNumber(payload.totalUsers),
        totalProducts: safeNumber(payload.totalProducts),
        outOfStock: safeNumber(payload.outOfStock),
        recentOrders,
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);
      toast.error("Unable to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const analytics = useMemo(() => {
    const inStock = Math.max(0, stats.totalProducts - stats.outOfStock);
    const inStockPct =
      stats.totalProducts > 0
        ? Math.round((inStock / stats.totalProducts) * 100)
        : 0;
    const outOfStockPct = stats.totalProducts > 0 ? 100 - inStockPct : 0;

    const recentRevenue = stats.recentOrders.reduce(
      (sum, o) => sum + o.total,
      0,
    );
    const avgOrderValue =
      stats.recentOrders.length > 0
        ? recentRevenue / stats.recentOrders.length
        : 0;
    const maxOrderTotal = Math.max(
      ...stats.recentOrders.map((o) => o.total),
      1,
    );

    const statusMap = stats.recentOrders.reduce<Record<string, number>>(
      (acc, order) => {
        const key = order.status || "UNKNOWN";
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      },
      {},
    );

    const statusBreakdown = Object.entries(statusMap)
      .map(([status, count]) => ({
        status,
        count,
        pct:
          stats.recentOrders.length > 0
            ? Math.round((count / stats.recentOrders.length) * 100)
            : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      inStock,
      inStockPct,
      outOfStockPct,
      recentRevenue,
      avgOrderValue,
      maxOrderTotal,
      statusBreakdown,
    };
  }, [stats]);

  const cards = [
    {
      label: "Total Orders",
      value: stats.totalOrders.toLocaleString("en-IN"),
      subtext: `${stats.recentOrders.length} recent tracked`,
      icon: ShoppingBagIcon,
      accent: "bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70",
      hoverBorder: "hover:border-emerald-200/70",
    },
    {
      label: "Total Users",
      value: stats.totalUsers.toLocaleString("en-IN"),
      subtext: "Registered accounts",
      icon: UsersIcon,
      accent: "bg-orange-50/80 text-orange-500 ring-1 ring-orange-100/70",
      hoverBorder: "hover:border-orange-200/70",
    },
    {
      label: "Total Products",
      value: stats.totalProducts.toLocaleString("en-IN"),
      subtext: `${analytics.inStock.toLocaleString("en-IN")} in stock`,
      icon: PackageIcon,
      accent: "bg-teal-50/80 text-teal-600 ring-1 ring-teal-100/70",
      hoverBorder: "hover:border-teal-200/70",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStock.toLocaleString("en-IN"),
      subtext:
        stats.outOfStock > 0
          ? `${analytics.outOfStockPct}% needs restock`
          : "All items stocked",
      icon: AlertTriangleIcon,
      accent:
        stats.outOfStock > 0
          ? "bg-rose-50/80 text-rose-500 ring-1 ring-rose-100/70"
          : "bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70",
      hoverBorder:
        stats.outOfStock > 0
          ? "hover:border-rose-200/70"
          : "hover:border-emerald-200/70",
    },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const inStockDash = (analytics.inStockPct / 100) * circumference;

  if (loading) return <Loading />;

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
            Dashboard
          </h1>
          <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
            Live overview of your InstantCart store performance and inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDashboard(true)}
          disabled={refreshing}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200/70 bg-white px-4 py-2 text-xs font-medium text-zinc-600 transition-all duration-200 hover:border-zinc-300/80 hover:bg-zinc-50 active:scale-95 disabled:opacity-50 sm:text-sm"
        >
          <RefreshCwIcon
            className={`size-3.5 stroke-[1.75] ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 sm:p-5 ${card.hoverBorder}`}
          >
            <div className="min-w-0">
              <p className="text-xs font-normal text-zinc-400">{card.label}</p>
              <p className="mt-1.5 truncate text-2xl font-medium text-zinc-800">
                {card.value}
              </p>
              <p className="mt-1 truncate text-xs font-normal text-zinc-400">
                {card.subtext}
              </p>
            </div>

            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${card.accent}`}
            >
              <card.icon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="flex flex-col justify-between rounded-2xl border border-zinc-200/60 bg-white p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <BarChart3Icon className="size-4 stroke-[1.75] text-orange-400" />
                <h2 className="text-base font-medium text-zinc-800">
                  Recent Order Values
                </h2>
              </div>
              <p className="mt-0.5 text-xs font-normal text-zinc-400">
                Revenue distribution across the latest orders
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-2">
              <div>
                <p className="text-[11px] font-normal text-zinc-400">
                  Recent Total
                </p>
                <p className="text-sm font-medium text-zinc-800">
                  {formatCurrency(analytics.recentRevenue)}
                </p>
              </div>
              <div className="h-7 w-px bg-zinc-200/70" />
              <div>
                <p className="text-[11px] font-normal text-zinc-400">
                  Avg. Order
                </p>
                <p className="text-sm font-medium text-orange-500">
                  {formatCurrency(analytics.avgOrderValue)}
                </p>
              </div>
            </div>
          </div>

          {stats.recentOrders.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center text-center text-zinc-400">
              <IndianRupeeIcon className="mb-2 size-7 stroke-[1.5] text-zinc-300" />
              <p className="text-sm font-normal text-zinc-400">
                No order data to chart yet
              </p>
            </div>
          ) : (
            <div className="mt-6">
              <div className="relative flex h-52 items-end justify-between gap-3 border-b border-zinc-100 pt-8 pb-2 sm:gap-5">
                <div className="pointer-events-none absolute inset-x-0 top-8 bottom-2 flex flex-col justify-between">
                  <div className="border-t border-dashed border-zinc-100" />
                  <div className="border-t border-dashed border-zinc-100" />
                  <div className="border-t border-dashed border-zinc-100" />
                </div>

                {stats.recentOrders.map((order) => {
                  const heightPct = Math.max(
                    12,
                    Math.round((order.total / analytics.maxOrderTotal) * 100),
                  );
                  const isHovered = hoveredOrderId === order.id;

                  return (
                    <div
                      key={order.id}
                      onMouseEnter={() => setHoveredOrderId(order.id)}
                      onMouseLeave={() => setHoveredOrderId(null)}
                      className="group relative z-10 flex h-full flex-1 flex-col items-center justify-end"
                    >
                      <div
                        className={`pointer-events-none absolute -top-2 z-20 whitespace-nowrap rounded-lg bg-zinc-800 px-2.5 py-1.5 text-[11px] font-medium text-white shadow-sm transition-all duration-150 ${
                          isHovered
                            ? "-translate-y-1 opacity-100"
                            : "translate-y-1 opacity-0"
                        }`}
                      >
                        <p>{formatCurrency(order.total)}</p>
                        <p className="text-[10px] font-normal text-zinc-300">
                          {order.itemsCount} items ·{" "}
                          {order.customerName || "Customer"}
                        </p>
                      </div>

                      <span className="mb-1.5 text-[10px] font-medium text-zinc-400 sm:text-xs">
                        {formatCompactCurrency(order.total)}
                      </span>

                      <div
                        style={{ height: `${heightPct}%` }}
                        className="w-full max-w-12 rounded-t-xl bg-emerald-200/80 transition-all duration-300 group-hover:bg-orange-300/80"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-3 sm:gap-5">
                {stats.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex-1 truncate text-center font-mono text-[11px] font-normal text-zinc-400"
                  >
                    #{String(order.id).padStart(4, "0")}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-5 lg:col-span-5">
          <section className="rounded-2xl border border-zinc-200/60 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-medium text-zinc-800">
                  Inventory Health
                </h2>
                <p className="mt-0.5 text-xs font-normal text-zinc-400">
                  In-stock vs. out-of-stock ratio
                </p>
              </div>
              <CheckCircle2Icon className="size-4.5 stroke-[1.75] text-emerald-500" />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-6 sm:justify-start">
              <div className="relative flex size-32 shrink-0 items-center justify-center">
                <svg className="size-full -rotate-90" viewBox="0 0 128 128">
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#FFE4E6"
                    strokeWidth="12"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${inStockDash} ${circumference}`}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-xl font-medium text-zinc-800">
                    {analytics.inStockPct}%
                  </span>
                  <span className="text-[10px] font-normal text-zinc-400">
                    In Stock
                  </span>
                </div>
              </div>

              <div className="min-w-36 flex-1 space-y-2.5">
                <div className="flex items-center justify-between rounded-xl bg-emerald-50/60 px-3 py-2">
                  <span className="flex items-center gap-2 text-xs font-normal text-zinc-600">
                    <span className="size-2 rounded-full bg-emerald-400" />
                    Available
                  </span>
                  <span className="text-xs font-medium text-emerald-700">
                    {analytics.inStock.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-rose-50/60 px-3 py-2">
                  <span className="flex items-center gap-2 text-xs font-normal text-zinc-600">
                    <span className="size-2 rounded-full bg-rose-300" />
                    Out of Stock
                  </span>
                  <span className="text-xs font-medium text-rose-600">
                    {stats.outOfStock.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="flex-1 rounded-2xl border border-zinc-200/60 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-medium text-zinc-800">
                  Order Status Mix
                </h2>
                <p className="mt-0.5 text-xs font-normal text-zinc-400">
                  Breakdown of latest orders
                </p>
              </div>
              <TrendingUpIcon className="size-4.5 stroke-[1.75] text-orange-400" />
            </div>

            {analytics.statusBreakdown.length === 0 ? (
              <p className="mt-6 text-center text-xs font-normal text-zinc-400">
                No recent orders available.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {analytics.statusBreakdown.map((item) => {
                  const badgeColor =
                    statusColors[item.status as keyof typeof statusColors] ??
                    "bg-zinc-100 text-zinc-600";

                  return (
                    <div key={item.status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${badgeColor}`}
                        >
                          {item.status.replaceAll("_", " ")}
                        </span>
                        <span className="font-normal text-zinc-500">
                          {item.count} ({item.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          style={{ width: `${item.pct}%` }}
                          className="h-full rounded-full bg-orange-300 transition-all duration-500"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-zinc-200/60 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-4 py-4 sm:px-6 sm:py-5">
          <div className="min-w-0">
            <h2 className="text-base font-medium text-zinc-800">
              Recent Orders
            </h2>
            <p className="mt-0.5 text-xs font-normal text-zinc-400 sm:text-sm">
              Latest five orders placed by customers.
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-orange-50/80 px-3.5 py-1.5 text-xs font-medium text-orange-600 transition-colors duration-200 hover:bg-orange-100/80 sm:text-sm"
          >
            View All
            <ArrowRightIcon className="size-3.5 stroke-[1.75]" />
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[680px] whitespace-nowrap text-left text-sm">
            <thead className="bg-zinc-50/70 text-xs font-medium text-zinc-400">
              <tr>
                <th className="px-4 py-3.5 sm:px-6">Order ID</th>
                <th className="px-4 py-3.5 sm:px-6">Customer</th>
                <th className="px-4 py-3.5 sm:px-6">Items</th>
                <th className="px-4 py-3.5 sm:px-6">Total</th>
                <th className="px-4 py-3.5 sm:px-6">Status</th>
                <th className="px-4 py-3.5 sm:px-6">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {stats.recentOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-zinc-400"
                  >
                    <ShoppingBagIcon className="mx-auto mb-3 size-7 stroke-[1.5] text-zinc-300" />
                    <p className="font-medium text-zinc-600">No orders yet</p>
                    <p className="mt-1 text-xs font-normal">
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
                      className="transition-colors duration-150 hover:bg-zinc-50/60"
                    >
                      <td className="px-4 py-4 font-mono text-xs font-normal text-zinc-500 sm:px-6">
                        #{String(order.id).padStart(6, "0")}
                      </td>

                      <td className="px-4 py-4 sm:px-6">
                        <p className="font-medium text-zinc-700">
                          {order.customerName || "Unknown Customer"}
                        </p>
                        <p className="text-xs font-normal text-zinc-400">
                          {order.customerEmail || "—"}
                        </p>
                      </td>

                      <td className="px-4 py-4 font-normal text-zinc-500 sm:px-6">
                        {order.itemsCount}{" "}
                        {order.itemsCount === 1 ? "item" : "items"}
                      </td>

                      <td className="px-4 py-4 font-medium text-zinc-700 sm:px-6">
                        {formatCurrency(order.total)}
                      </td>

                      <td className="px-4 py-4 sm:px-6">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${color}`}
                        >
                          {status.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td className="px-4 py-4 font-normal text-zinc-400 sm:px-6">
                        {formatDate(order.createdAt)}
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
      </section>
    </div>
  );
}