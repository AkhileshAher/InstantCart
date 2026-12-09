import { ChevronRightIcon, CreditCardIcon } from "lucide-react";

import type { Dispatch, SetStateAction } from "react";

interface CheckoutPaymentProps {
  setStep: Dispatch<SetStateAction<string>>;
  paymentMethod: string;
  setPaymentMethod: Dispatch<SetStateAction<string>>;
}

const PAYMENT_METHODS = [
  {
    value: "CARD",
    label: "Credit / Debit Card",
    description: "Pay securely through Razorpay",
  },
  {
    value: "COD",
    label: "Cash on Delivery",
    description: "Pay when you receive your order",
  },
];

export default function CheckoutPayment({
  setStep,
  paymentMethod,
  setPaymentMethod,
}: CheckoutPaymentProps) {
  const handleContinue = () => {
    if (!PAYMENT_METHODS.some((method) => method.value === paymentMethod)) {
      return;
    }

    setStep("review");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="bg-white rounded-2xl p-6 animate-fade-in">
      <h2 className="text-lg font-semibold text-app-green mb-5 flex items-center gap-2">
        <CreditCardIcon className="size-5" />
        Payment Method
      </h2>

      <div className="space-y-3">
        {PAYMENT_METHODS.map((method) => {
          const isSelected = paymentMethod === method.value;

          return (
            <label
              key={method.value}
              className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? "border-app-green bg-app-cream"
                  : "border-app-border hover:border-app-green-lighter"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={method.value}
                checked={isSelected}
                onChange={() => setPaymentMethod(method.value)}
                className="size-4 text-app-green"
              />

              <div>
                <p className="text-sm font-semibold text-app-green">
                  {method.label}
                </p>

                <p className="text-xs text-app-text-light">
                  {method.description}
                </p>
              </div>
            </label>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleContinue}
        disabled={
          !PAYMENT_METHODS.some((method) => method.value === paymentMethod)
        }
        className="mt-6 px-6 py-3 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Review Order
        <ChevronRightIcon className="size-4" />
      </button>
    </div>
  );
}
