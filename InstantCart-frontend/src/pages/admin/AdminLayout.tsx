import { Navigate, NavLink, Outlet } from "react-router-dom";
import {
  BarChart3Icon,
  LogOutIcon,
  PackageSearchIcon,
  PlusIcon,
  ShieldIcon,
  ShoppingBagIcon,
  TruckIcon,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/Loading";

export default function AdminLayout() {
  const { user, loading } = useAuth();

  const adminLinkData = [
    { to: "/admin", label: "Dashboard", icon: BarChart3Icon },
    { to: "/admin/products/new", label: "Add Product", icon: PlusIcon },
    { to: "/admin/products", label: "Products", icon: PackageSearchIcon },
    { to: "/admin/orders", label: "Orders", icon: ShoppingBagIcon },
    {
      to: "/admin/delivery-partners",
      label: "Delivery Partners",
      icon: TruckIcon,
    },
  ];

  if (loading) return <Loading />;

  if (!user || user.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAFBFB] text-zinc-700">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:px-8 lg:py-8">
        <aside className="h-fit w-full shrink-0 rounded-2xl border border-zinc-200/60 bg-white p-4 lg:sticky lg:top-24 lg:w-64">
          <div className="mb-4 flex items-center justify-between border-b border-zinc-100 pb-4 lg:block">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
                <ShieldIcon className="size-4.5 stroke-[1.75]" />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-base font-medium tracking-tight text-zinc-800">
                  Admin Panel
                </h2>
                <p className="truncate text-xs font-normal text-zinc-400">
                  {user.name || user.role}
                </p>
              </div>
            </div>

            <span className="inline-flex rounded-full bg-orange-50/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-orange-500 ring-1 ring-orange-100/70 lg:mt-3">
              {user.role}
            </span>
          </div>

          <nav className="flex flex-row gap-1.5 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:overflow-visible lg:pb-0">
            {adminLinkData.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/admin"}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                      : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700"
                  }`
                }
              >
                <link.icon className="size-4 shrink-0 stroke-[1.75]" />
                <span>{link.label}</span>
              </NavLink>
            ))}

            <div className="my-1.5 hidden border-t border-zinc-100 lg:block" />

            <NavLink
              to="/"
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-500 transition-colors duration-200 hover:bg-rose-50/70 hover:text-rose-600"
            >
              <LogOutIcon className="size-4 shrink-0 stroke-[1.75]" />
              <span>Exit</span>
            </NavLink>
          </nav>
        </aside>

        <main className="min-w-0 flex-1 pb-20">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
