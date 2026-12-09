import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { Order, ApiResponse } from "../types";

import Loading from "../components/Loading";
import {
  ArrowLeftIcon,
  MapPinIcon,
  PhoneIcon,
  PackageIcon,
} from "lucide-react";

import OrderOTP from "../components/OrderTracking/OrderOTP";
import LiveMap from "../components/OrderTracking/LiveMap";
import OrderTimeLine from "../components/OrderTracking/OrderTimeLine";

import api from "../config/api";
import toast from "react-hot-toast";

type LiveLocation = {
  lat: number;
  lng: number;
};

function OrderTracking() {
  const currency = "₹";

  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const [liveLocation, setLiveLocation] = useState<LiveLocation | null>(null);

  // Fetch order details.
  useEffect(() => {
    if (!id) {
      navigate("/orders", { replace: true });
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);

      try {
        const response = await api.get<ApiResponse<Order>>(`/api/orders/${id}`);

        const orderData = response.data.data;

        if (!orderData) {
          toast.error("Order not found");
          navigate("/orders", { replace: true });
          return;
        }

        setOrder(orderData);
      } catch (error: any) {
        console.error("Fetch order error:", error);

        toast.error(
          error?.response?.data?.message || "Unable to fetch order details",
        );

        navigate("/orders", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    void fetchOrder();
  }, [id, navigate]);

  // Fetch delivery partner's live location.
  useEffect(() => {
    if (
      !id ||
      !order ||
      ["DELIVERED", "CANCELLED", "PLACED"].includes(order.status)
    ) {
      setLiveLocation(null);
      return;
    }

    let isActive = true;

    const fetchLocation = async () => {
      try {
        const response = await api.get(`/api/orders/${id}/location`);

        // Support the standard ApiResponse wrapper.
        const data = response.data?.data ?? response.data;

        const location = data?.liveLocation;

        if (
          location?.lat != null &&
          location?.lng != null &&
          location?.updatedAt
        ) {
          const lat = Number(location.lat);
          const lng = Number(location.lng);

          if (isActive && Number.isFinite(lat) && Number.isFinite(lng)) {
            setLiveLocation({ lat, lng });
          }
        }
      } catch (error) {
        // Avoid showing a toast every 10 seconds.
        console.error("Unable to fetch delivery location:", error);
      }
    };

    void fetchLocation();

    const interval = setInterval(() => {
      void fetchLocation();
    }, 10000);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [id, order?.status]);

  if (loading) {
    return <Loading />;
  }

  if (!order) {
    return null;
  }

  // Backend order IDs are Long values.
  const orderId = String(order.id);

  const orderItems = Array.isArray(order.items) ? order.items : [];

  const shippingAddress = order.shippingAddress;

  const deliveryPartner = order.deliveryPartner;

  // Order item snapshot fields.
  const getItemDetails = (item: any) => {
    const name =
      item.productName || item.name || item.product?.name || "Product";

    const image =
      item.productImage ||
      item.imageUrl ||
      item.avatar ||
      item.product?.image ||
      "";

    const price = Number(
      item.unitPrice ?? item.price ?? item.product?.price ?? 0,
    );

    const quantity = Number(item.quantity ?? 0);

    return {
      name,
      image,
      price,
      quantity,
    };
  };

  const subtotal = Number(order.subTotal ?? 0);
  const deliveryFee = Number(order.deliveryFee ?? 0);
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = Number(order.total ?? 0);

  const formatAmount = (amount: number) => amount.toFixed(2);

  return (
    <div className="min-h-screen mb-20 bg-app-cream">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 text-sm text-app-text-light hover:text-app-green mb-6 transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
          Back to Orders
        </button>

        {/* Order Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-app-green">
              Order #{orderId.slice(-8).toUpperCase()}
            </h1>

            <p className="text-sm text-app-text-light mt-1">
              Placed on{" "}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Date unavailable"}
            </p>
          </div>

          <span
            className={`
              px-4 py-1.5
              text-sm font-semibold
              rounded-full
              ${
                order.status === "DELIVERED"
                  ? "bg-green-100 text-green-700"
                  : order.status === "CANCELLED"
                    ? "bg-red-100 text-red-700"
                    : "bg-app-orange/10 text-app-orange"
              }
            `}
          >
            {order.status?.replaceAll("_", " ")}
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Section */}
          <div className="lg:col-span-2 space-y-6">
            <OrderOTP order={order} />

            <LiveMap order={order} liveLocation={liveLocation} />

            <OrderTimeLine order={order} />

            {/* Delivery Partner */}
            {deliveryPartner &&
              order.status !== "DELIVERED" &&
              order.status !== "CANCELLED" && (
                <div className="bg-white rounded-2xl p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="size-11 rounded-full bg-app-green flex items-center justify-center">
                      <span className="text-white font-semibold text-sm">
                        {deliveryPartner.name?.charAt(0).toUpperCase() || "D"}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-app-green">
                        {deliveryPartner.name}
                      </p>

                      <p className="text-xs text-app-text-light capitalize">
                        {deliveryPartner.vehicleType || "Delivery"} · Delivery
                        Partner
                      </p>
                    </div>
                  </div>

                  {deliveryPartner.phone && (
                    <a
                      href={`tel:${deliveryPartner.phone}`}
                      aria-label="Call delivery partner"
                      className="p-2.5 bg-app-cream rounded-xl hover:bg-app-cream-dark transition-colors"
                    >
                      <PhoneIcon className="size-4 text-app-green" />
                    </a>
                  )}
                </div>
              )}
          </div>

          {/* Right Section */}
          <div className="space-y-5">
            {/* Delivery Address */}
            <div className="bg-white rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-app-green mb-3 flex items-center gap-2">
                <MapPinIcon className="size-4" />
                Delivery Address
              </h3>

              {shippingAddress ? (
                <p className="text-sm text-app-text-light leading-relaxed">
                  {shippingAddress.label}
                  <br />
                  {shippingAddress.addressLine || shippingAddress.address}
                  <br />
                  {shippingAddress.city}, {shippingAddress.state}{" "}
                  {shippingAddress.zip}
                </p>
              ) : (
                <p className="text-sm text-app-text-light">
                  Address unavailable
                </p>
              )}
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-app-green mb-3">
                Items ({orderItems.length})
              </h3>

              <div className="space-y-3">
                {orderItems.map((item: any, index) => {
                  const details = getItemDetails(item);

                  return (
                    <div
                      key={item.id ?? index}
                      className="flex items-center gap-3"
                    >
                      {details.image ? (
                        <img
                          src={details.image}
                          alt={details.name}
                          className="size-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="size-10 rounded-lg bg-app-cream flex items-center justify-center">
                          <PackageIcon className="size-5 text-app-text-light" />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-app-green truncate">
                          {details.name}
                        </p>

                        <p className="text-xs text-app-text-light">
                          x{details.quantity}
                        </p>
                      </div>

                      <span className="text-sm font-semibold">
                        {currency}
                        {formatAmount(details.price * details.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Price Summary */}
              <div className="mt-4 pt-3 border-t border-app-border space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-app-text-light">Subtotal</span>

                  <span>
                    {currency}
                    {formatAmount(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-app-text-light">Delivery</span>

                  <span>
                    {deliveryFee === 0
                      ? "Free"
                      : `${currency}${formatAmount(deliveryFee)}`}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-app-text-light">Tax</span>

                  <span>
                    {currency}
                    {formatAmount(tax)}
                  </span>
                </div>

                <div className="flex justify-between pt-2 border-t border-app-border font-semibold text-app-green">
                  <span>Total</span>

                  <span>
                    {currency}
                    {formatAmount(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrderTracking;
