
import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import type { Product } from "../types";
import Loading from "../components/Loading";
import ProductCard from "../components/ProductCard";
import api from "../config/api";

function FlashDeals() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchFlashDeals = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/api/products/flash-deals");

                if (isMounted) {
                    const availableProducts: Product[] = response.data.data.filter(
                        (product: Product) => product.stock > 0
                    );

                    setProducts(availableProducts);
                }
            } catch (err: any) {
                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Failed to fetch flash deals."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchFlashDeals();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <div className="min-h-screen bg-app-cream">

            {/* Banner */}
            <div className="bg-linear-to-r from-violet-300 to-blue-300 text-orange-400 py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

                    <div className="flex items-center justify-center gap-2 mb-3">
                        <Zap className="size-6 fill-white" />

                        <h1 className="text-3xl font-semibold">
                            Flash Deals
                        </h1>

                        <Zap className="size-6 fill-white" />
                    </div>

                    <p className="text-black/80 max-w-md mx-auto">
                        Limited-time offers on your favourite organic
                        products. Grab them before they're gone!
                    </p>

                </div>
            </div>

            {/* Products */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {loading ? (
                    <Loading />
                ) : error ? (
                    <div className="text-center py-16">
                        <p className="text-red-500">{error}</p>
                    </div>
                ) : products.length === 0 ? (
                    <div className="text-center py-16">

                        <Zap className="size-16 text-app-border mx-auto mb-4" />

                        <h2 className="text-lg font-semibold text-app-green mb-2">
                            No deals right now
                        </h2>

                        <p className="text-sm text-app-text-light">
                            Check back soon for amazing offers!
                        </p>

                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">

                        {products.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}

                    </div>
                )}

            </div>

        </div>
    );
}

export default FlashDeals;
