import { Navigate, Outlet } from "react-router-dom";
import { LogOutIcon, TruckIcon } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/Loading";

export default function DeliveryLayout() {
  const { deliveryPartner, loading, deliveryLogout } = useAuth();

  if (loading) return <Loading />;

  if (!deliveryPartner) {
    return <Navigate to="/delivery/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAFBFB] text-zinc-700">
      <header className="sticky top-0 z-40 border-b border-zinc-200/60 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100/80">
              <TruckIcon className="size-4.5 stroke-[1.75]" />
            </div>

            <div className="min-w-0">
              <span className="block truncate text-base font-medium tracking-tight text-zinc-800 sm:text-[17px]">
                InstantCart Delivery
              </span>
              <span className="hidden items-center gap-1.5 text-[11px] font-normal text-emerald-600/80 sm:inline-flex">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                Partner Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 rounded-full border border-zinc-200/60 bg-zinc-50/70 py-1 pl-1.5 pr-3 transition-colors duration-200 hover:bg-zinc-100/60">
              <div className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-medium text-orange-700">
                {deliveryPartner.name?.charAt(0)?.toUpperCase() || "D"}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-36 truncate text-xs font-medium leading-tight text-zinc-700">
                  {deliveryPartner.name}
                </p>
                <p className="text-[11px] font-normal leading-tight text-zinc-400">
                  Delivery Partner
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void deliveryLogout()}
              title="Logout"
              aria-label="Logout"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200/70 bg-white px-3.5 py-2 text-xs font-medium text-zinc-500 transition-all duration-200 hover:border-rose-200/80 hover:bg-rose-50/70 hover:text-rose-600 active:scale-95"
            >
              <LogOutIcon className="size-3.5 stroke-[1.75]" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-20 sm:px-6 lg:px-8 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}
