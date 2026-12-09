
import {
    ChevronRightIcon,
    MapPinIcon,
    PlusIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { Address } from "../../types";

interface CheckoutAddressProps {
    address: Address[];
    setAddress: (address: Address) => void;
    setStep: (step: string) => void;
    selectedAddress: Address | null;
}

export default function CheckoutAddress({
    address,
    setAddress,
    setStep,
    selectedAddress,
}: CheckoutAddressProps) {

    const handleContinue = () => {
        if (!selectedAddress?.id) {
            return;
        }

        setStep("payment");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <div className="bg-white rounded-2xl p-6 animate-fade-in">

            <h2 className="text-lg font-semibold text-app-green mb-5 flex items-center gap-2">
                <MapPinIcon className="size-5" />
                Delivery Address
            </h2>

            {address.length > 0 ? (
                <div className="mb-6">

                    <h3 className="text-sm font-semibold text-app-green mb-3">
                        Saved Addresses
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-3">

                        {address.map((addr) => {

                            const isSelected =
                                selectedAddress?.id === addr.id;

                            return (
                                <button
                                    type="button"
                                    key={addr.id}
                                    onClick={() => setAddress(addr)}
                                    className={`w-full text-left p-4 rounded-xl border cursor-pointer transition-colors ${
                                        isSelected
                                            ? "border-app-green bg-app-cream"
                                            : "border-app-border hover:bg-app-cream"
                                    }`}
                                >

                                    <div className="flex items-center gap-2 mb-1">

                                        <MapPinIcon className="size-4 text-app-green" />

                                        <span className="font-semibold text-zinc-900 text-sm">
                                            {addr.label}
                                        </span>

                                        {addr.isDefault && (
                                            <span className="text-[10px] font-semibold text-app-orange uppercase tracking-wider bg-orange-50 px-2 py-0.5 rounded-full">
                                                Default
                                            </span>
                                        )}

                                    </div>

                                    <p className="text-sm text-zinc-600 break-words">
                                        {addr.address}
                                    </p>

                                    <p className="text-xs text-zinc-500">
                                        {addr.city}, {addr.state} {addr.zip}
                                    </p>

                                    {isSelected && (
                                        <p className="text-xs text-app-green font-semibold mt-2">
                                            Selected
                                        </p>
                                    )}

                                </button>
                            );
                        })}

                    </div>

                </div>
            ) : (
                <div className="text-center py-8 mb-4">

                    <MapPinIcon className="size-10 text-gray-300 mx-auto mb-3" />

                    <p className="text-sm font-medium text-zinc-700">
                        No saved addresses found
                    </p>

                    <p className="text-xs text-zinc-500 mt-1">
                        Add a delivery address to continue.
                    </p>

                </div>
            )}

            <Link
                to="/addresses"
                className="mt-4 px-6 py-3 border border-gray-600 text-gray-600 rounded-xl flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
            >
                Add New Address
                <PlusIcon className="size-4" />
            </Link>

            <button
                type="button"
                onClick={handleContinue}
                disabled={!selectedAddress?.id}
                className="mt-6 px-6 py-3 bg-app-green text-white font-semibold rounded-xl hover:bg-app-green-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
                Continue to Payment
                <ChevronRightIcon className="size-4" />
            </button>

        </div>
    );
}
