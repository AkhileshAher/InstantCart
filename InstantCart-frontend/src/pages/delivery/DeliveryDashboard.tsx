import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2Icon,
  NavigationIcon,
  PackageIcon,
  RefreshCwIcon,
  TruckIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import OtpModal from "../../components/Delivery/OtpModal";
import CancelModal from "../../components/Delivery/CancelModal";
import DeliveryOrderCard from "../../components/Delivery/DeliveryOrderCard";
import Loading from "../../components/Loading";

import type { Order } from "../../types";
import api from "../../config/api";

type DeliveryTab = "ACTIVE" | "DELIVERED";

export default function DeliveryDashboard() {
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [tab, setTab] = useState<DeliveryTab>("ACTIVE");

  const [tracking, setTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  const [otpModal, setOtpModal] = useState<string | null>(null);
  const [otp, setOtp] = useState("");

  const [cancelModal, setCancelModal] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const fetchOrders = useCallback(async (isManual = false) => {
    if (isManual) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await api.get("/api/delivery/orders");
      const data: Order[] = response.data?.data ?? [];
      setAllOrders(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to load deliveries",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const stats = useMemo(() => {
    const active = allOrders.filter(
      (o) => o.status === "ASSIGNED" || o.status === "OUT_FOR_DELIVERY",
    );
    const outForDelivery = allOrders.filter(
      (o) => o.status === "OUT_FOR_DELIVERY",
    );
    const delivered = allOrders.filter((o) => o.status === "DELIVERED");

    return {
      activeCount: active.length,
      outForDeliveryCount: outForDelivery.length,
      deliveredCount: delivered.length,
    };
  }, [allOrders]);

  const orders = useMemo(() => {
    return tab === "ACTIVE"
      ? allOrders.filter(
          (order) =>
            order.status === "ASSIGNED" || order.status === "OUT_FOR_DELIVERY",
        )
      : allOrders.filter((order) => order.status === "DELIVERED");
  }, [allOrders, tab]);

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      await api.put(`/api/delivery/orders/${orderId}/status`, {
        status,
      });

      toast.success(
        status === "OUT_FOR_DELIVERY"
          ? "Order is out for delivery"
          : status === "CANCELLED"
            ? "Delivery cancelled"
            : `Status updated to ${status}`,
      );

      await fetchOrders(true);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

  const handleComplete = async () => {
    if (!otpModal || !otp.trim()) {
      toast.error("Please enter the delivery OTP");
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/api/delivery/orders/${otpModal}/deliver`, {
        otp: otp.trim(),
      });

      toast.success("Delivery completed successfully");

      setOtpModal(null);
      setOtp("");

      await fetchOrders(true);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to complete delivery",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    if (!cancelModal) return;

    if (!cancelReason.trim()) {
      toast.error("Please provide a cancellation reason");
      return;
    }

    setSubmitting(true);

    try {
      await api.put(`/api/delivery/orders/${cancelModal}/status`, {
        status: "CANCELLED",
        reason: cancelReason.trim(),
      });

      toast.success("Delivery cancelled successfully");

      setCancelModal(null);
      setCancelReason("");

      await fetchOrders(true);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to cancel delivery",
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const activeOrders = allOrders.filter(
      (order) => order.status === "OUT_FOR_DELIVERY",
    );

    if (!tracking || activeOrders.length === 0) {
      return;
    }

    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      setTracking(false);
      return;
    }

    const sendLocation = async (position: GeolocationPosition) => {
      const { latitude, longitude } = position.coords;

      await Promise.allSettled(
        activeOrders.map((order) =>
          api.put(`/api/delivery/orders/${order.id}/location`, {
            lat: latitude,
            lng: longitude,
          }),
        ),
      );
    };

    watchIdRef.current = navigator.geolocation.watchPosition(
      sendLocation,
      () => {
        toast.error("Unable to access your location");
        setTracking(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 10000,
      },
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [allOrders, tracking]);

  const handleTrackingToggle = () => {
    setTracking((previous) => !previous);
  };

  const canTrack = tracking || stats.outForDeliveryCount > 0;

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
            Delivery Dashboard
          </h1>
          <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
            Manage your assigned deliveries and share live location updates.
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

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-emerald-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">Active Assigned</p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.activeCount}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
            <PackageIcon className="size-4.5 stroke-[1.75]" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-orange-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">
              Out For Delivery
            </p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.outForDeliveryCount}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-orange-50/80 text-orange-500 ring-1 ring-orange-100/70">
            <TruckIcon className="size-4.5 stroke-[1.75]" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-teal-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">Completed</p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.deliveredCount}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50/80 text-teal-600 ring-1 ring-teal-100/70">
            <CheckCircle2Icon className="size-4.5 stroke-[1.75]" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200/60 bg-white p-1">
          {(["ACTIVE", "DELIVERED"] as const).map((item) => {
            const count =
              item === "ACTIVE" ? stats.activeCount : stats.deliveredCount;
            const isActive = tab === item;

            return (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                    : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                <span>{item === "ACTIVE" ? "Active" : "Delivered"}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? "bg-emerald-100/80 text-emerald-700"
                      : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleTrackingToggle}
          disabled={!canTrack}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm ${
            tracking
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100/70"
              : "border border-zinc-200/70 bg-white text-zinc-600 hover:border-zinc-300/80 hover:bg-zinc-50"
          }`}
        >
          <NavigationIcon
            className={`size-3.5 stroke-[1.75] ${
              tracking ? "animate-pulse text-emerald-600" : "text-orange-400"
            }`}
          />
          {tracking ? "Sharing Live Location" : "Share Location"}
        </button>
      </div>

      {loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/60 bg-white px-4 py-16 text-center">
          <div className="mx-auto mb-3.5 flex size-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-300 ring-1 ring-zinc-100">
            <PackageIcon className="size-6 stroke-[1.5]" />
          </div>

          <p className="text-base font-medium text-zinc-700">
            No {tab === "ACTIVE" ? "active" : "delivered"} deliveries
          </p>

          <p className="mt-1 text-sm font-normal text-zinc-400">
            {tab === "ACTIVE"
              ? "You'll see new delivery assignments here."
              : "Completed deliveries will appear here."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <DeliveryOrderCard
              key={String(order.id)}
              order={order}
              tab={tab}
              handleUpdateStatus={handleUpdateStatus}
              setOtpModal={setOtpModal}
              setCancelModal={setCancelModal}
            />
          ))}
        </div>
      )}

      {otpModal && (
        <OtpModal
          orderId={otpModal}
          setOtpModal={setOtpModal}
          otp={otp}
          setOtp={setOtp}
          handleComplete={handleComplete}
          submitting={submitting}
        />
      )}

      {cancelModal && (
        <CancelModal
          setCancelModal={setCancelModal}
          cancelReason={cancelReason}
          setCancelReason={setCancelReason}
          handleCancel={handleCancel}
          submitting={submitting}
        />
      )}
    </div>
  );
}
