
interface RazorpayPaymentResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    order_id: string;

    handler: (
        response: RazorpayPaymentResponse
    ) => void | Promise<void>;

    modal?: {
        ondismiss?: () => void;
    };

    theme?: {
        color: string;
    };
}

interface RazorpayErrorResponse {
    error?: {
        description?: string;
        code?: string;
        reason?: string;
    };
}

interface RazorpayInstance {
    open: () => void;

    on: (
        event: "payment.failed",
        callback: (response: RazorpayErrorResponse) => void
    ) => void;
}

interface Window {
    Razorpay: new (
        options: RazorpayOptions
    ) => RazorpayInstance;
}
