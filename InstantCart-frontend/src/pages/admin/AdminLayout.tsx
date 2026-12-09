import { Navigate, NavLink, Outlet } from "react-router-dom";
import {
  PlusIcon,
  PackageSearchIcon,
  ShoppingBagIcon,
  LogOutIcon,
  BarChart3Icon,
  ShieldIcon,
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
    <div className="min-h-screen bg-app-cream">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:flex-row lg:px-8">
        <aside className="h-fit w-full shrink-0 rounded-2xl border border-app-border bg-white p-4 lg:w-64">
          <div className="mb-4 border-b border-app-border pb-4">
            <h2 className="flex items-center gap-2 px-2 text-lg font-semibold text-app-green">
              <ShieldIcon className="size-5 text-green-900" />
              Admin Panel
            </h2>

            <p className="mt-1 px-2 text-xs text-app-text-light">
              Logged in as {user.role}
            </p>
          </div>

          <nav className="flex flex-col gap-1.5">
            {adminLinkData.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/admin"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md p-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-app-green text-white"
                      : "text-app-text-light hover:bg-orange-50 hover:text-zinc-900"
                  }`
                }
              >
                <link.icon className="size-4" />
                {link.label}
              </NavLink>
            ))}

            <NavLink
              to="/"
              className="flex items-center gap-3 rounded-md p-2.5 text-sm text-app-text-light transition-colors hover:bg-orange-50 hover:text-zinc-900"
            >
              <LogOutIcon className="size-4" />
              Exit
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
