
import { useState } from "react";
import { CheckIcon, TruckIcon } from "lucide-react";
import toast from "react-hot-toast";

import type { Address, ApiResponse, Order } from "../../types";
import api from "../../config/api";

interface CheckoutReviewProps {
  address: Address;
  items: any[];
  handlePlaceOrder: () => void | Promise<void>;
  loading: boolean;
  total: number;
  paymentMethod: string;
  onPaymentSuccess: (order: Order) => void | Promise<void>;
}

interface RazorpayPaymentResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface CreatePaymentResponse {
  razorpayOrderId: string;
  keyId: string;
  amount: number;
  currency: string;
}

interface VerifyPaymentResponse {
  paymentStatus: string;
  message: string;
  order: Order;
}

export default function CheckoutReview({
  address,
  items,
  handlePlaceOrder,
  loading,
  total,
  paymentMethod,
  onPaymentSuccess,
}: CheckoutReviewProps) {
  const currency = "₹";

  const [processing, setProcessing] = useState(false);

  const isProcessing = processing || loading;

  // Calculate discounted unit price.
  const getDiscountedPrice = (product: any): number => {
    const price = Number(product.price) || 0;
    const discount = Number(product.discountPercent) || 0;

    return price * (1 - discount / 100);
  };

  // Calculate discounted line total.
  const getLineTotal = (product: any, quantity: number): number => {
    return (
      Math.round(
        getDiscountedPrice(product) * Number(quantity) * 100
      ) / 100
    );
  };

  // Handle COD order.
  const handleCOD = async () => {
    try {
      await handlePlaceOrder();
    } catch (error: any) {
      console.error("COD order error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to place your order"
      );
    } finally {
      setProcessing(false);
    }
  };

  // Verify successful Razorpay payment.
  const paymentHandler = async (
    paymentResponse: RazorpayPaymentResponse
  ) => {
    try {
      const response = await api.post<
        ApiResponse<VerifyPaymentResponse>
      >("/api/payments/verify", {
        razorpayOrderId: paymentResponse.razorpay_order_id,
        razorpayPaymentId: paymentResponse.razorpay_payment_id,
        razorpaySignature: paymentResponse.razorpay_signature,
      });

      const result = response.data?.data;

      if (
        result?.paymentStatus !== "SUCCESS" ||
        !result?.order
      ) {
        throw new Error(
          result?.message || "Payment verification failed"
        );
      }

      toast.success("Payment successful and order placed!");

      await onPaymentSuccess(result.order);
    } catch (error: any) {
      console.error("Payment verification error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Payment verification failed. Please contact support if money was deducted."
      );
    } finally {
      setProcessing(false);
    }
  };

  // Initialize Razorpay payment.
  const handleOnlinePayment = async () => {
    try {
      if (!window.Razorpay) {
        throw new Error(
          "Payment gateway failed to load. Please refresh the page."
        );
      }

      // Create payment order on backend.
      const response = await api.post<
        ApiResponse<CreatePaymentResponse>
      >("/api/payments/create-order", {
        addressId: address.id,
      });

      const paymentData = response.data?.data;

      if (
        !paymentData?.razorpayOrderId ||
        !paymentData?.keyId ||
        paymentData.amount == null ||
        !paymentData.currency
      ) {
        throw new Error(
          "Invalid payment initialization response"
        );
      }

      const options = {
        key: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        name: "InstantCart",
        description: "Payment for your order",
        order_id: paymentData.razorpayOrderId,

        handler: async (
          paymentResponse: RazorpayPaymentResponse
        ) => {
          await paymentHandler(paymentResponse);
        },

        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast.error("Payment cancelled");
          },
        },

        theme: {
          color: "#7c3aed",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response: any) => {
        console.error(
          "Razorpay payment failed:",
          response.error
        );

        toast.error(
          response.error?.description ||
            "Payment failed. Please try again."
        );

        setProcessing(false);
      });

      razorpay.open();
    } catch (error: any) {
      console.error("Payment initialization error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to initialize payment"
      );

      setProcessing(false);
    }
  };

  // Main checkout handler.
  const handlePay = async () => {
    if (isProcessing) return;

    if (!address?.id) {
      toast.error("Please select a delivery address");
      return;
    }

    if (!items?.length) {
      toast.error("Your cart is empty");
      return;
    }

    // Match backend PaymentMethod enum.
    if (!["CARD", "COD"].includes(paymentMethod)) {
      toast.error("Please select a valid payment method");
      return;
    }

    setProcessing(true);

    if (paymentMethod === "COD") {
      await handleCOD();
      return;
    }

    await handleOnlinePayment();
  };

  return (
    <div className="bg-white rounded-2xl p-6 animate-fade-in">
      <h2 className="text-lg font-semibold text-app-green mb-5 flex items-center gap-2">
        <CheckIcon className="size-5" />
        Review Your Order
      </h2>

      {/* Delivery Address */}
      <div className="mb-5 p-4 bg-app-cream rounded-xl">
        <div className="flex items-center gap-2 mb-2">
          <TruckIcon className="size-4 text-app-green" />

          <span className="text-sm font-semibold text-app-green">
            Delivery Address
          </span>
        </div>

        <p className="text-sm text-app-text-light">
          {address.label} — {address.addressLine},{" "}
          {address.city}, {address.state} {address.zip}
        </p>
      </div>

      {/* Cart Items */}
      <div className="space-y-3 mb-5">
        {items.map((item) => {
          const product = item.product;

          const originalPrice = Number(product.price) || 0;
          const discount = Number(product.discountPercent) || 0;

          const hasDiscount = discount > 0;

          const lineTotal = getLineTotal(
            product,
            item.quantity
          );

          return (
            <div
              key={product.id}
              className="flex items-center gap-3"
            >
              <img
                src={product.image}
                alt={product.name}
                className="size-12 rounded-lg object-cover"
              />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-app-green truncate">
                  {product.name}
                </p>

                <p className="text-xs text-app-text-light">
                  Qty: {item.quantity}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm font-semibold">
                  {currency}
                  {lineTotal.toFixed(2)}
                </p>

                {hasDiscount && (
                  <p className="text-xs text-gray-400 line-through">
                    {currency}
                    {(
                      originalPrice * Number(item.quantity)
                    ).toFixed(2)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Total */}
      <div className="border-t border-app-border pt-4 mb-5 flex items-center justify-between">
        <span className="text-sm font-semibold text-app-green">
          Total Amount
        </span>

        <span className="text-lg font-bold text-app-green">
          {currency}
          {Number(total).toFixed(2)}
        </span>
      </div>

      {/* Place Order */}
      <button
        type="button"
        onClick={handlePay}
        disabled={isProcessing}
        className="w-full py-3 bg-app-orange text-white font-semibold rounded-xl hover:bg-app-orange-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
      >
        {isProcessing
          ? "Processing..."
          : `Place Order — ${currency}${Number(total).toFixed(2)}`}
      </button>

      <p className="text-xs text-center text-gray-400 mt-3">
        {paymentMethod === "COD"
          ? "Pay when your order is delivered."
          : "Secure payment powered by Razorpay."}
      </p>
    </div>
  );
}
