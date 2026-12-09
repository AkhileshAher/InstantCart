import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PlusIcon, EditIcon, XIcon } from "lucide-react";
import Loading from "../../components/Loading";
import api from "../../config/api";
import toast from "react-hot-toast";
import Alert from "../../components/Alert";

interface Product {
  id: number;
  categoryId: number | null;
  categoryName: string | null;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  unit: string;
  stock: number;
  image: string;
  isOrganic: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(price) || 0);

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAlert, setShowAlert] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<{
    id: number;
    name: string;
  } | null>(null);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await api.get("/api/products/all");
      const data = response.data?.data ?? response.data;

      setProducts(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Fetch admin products error:", error);
      toast.error(error?.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const onConfirm = (product: Product) => {
    setSelectedProduct({
      id: product.id,
      name: product.name,
    });
    setShowAlert(true);
  };

  const confirmMarkOutOfStock = async () => {
    if (!selectedProduct || deleting) return;

    setDeleting(true);

    try {
      await api.delete(`/api/products/${selectedProduct.id}`);

      // Backend performs a soft delete by setting isActive=false.
      setProducts((previous) =>
        previous.filter((product) => product.id !== selectedProduct.id),
      );

      toast.success("Product removed successfully");
      setShowAlert(false);
      setSelectedProduct(null);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update product");
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      {showAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Alert
            message={`Do you really want to remove ${selectedProduct?.name}?`}
            onConfirm={confirmMarkOutOfStock}
            onCancel={() => {
              if (!deleting) {
                setShowAlert(false);
                setSelectedProduct(null);
              }
            }}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-app-border bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-app-border px-6 py-5">
          <div>
            <h2 className="text-xl font-semibold text-zinc-900">Products</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Manage your store products.
            </p>
          </div>

          <Link
            to="/admin/products/new"
            className="flex items-center gap-2 rounded-xl bg-app-green px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-950"
          >
            <PlusIcon className="size-4" />
            Add Product
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-app-cream/50 text-xs font-semibold uppercase text-zinc-500">
              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-app-border">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-zinc-500"
                  >
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-zinc-50/50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="size-12 rounded-lg border border-app-border object-cover"
                          />
                        ) : (
                          <div className="flex size-12 items-center justify-center rounded-lg bg-app-cream text-xs text-zinc-400">
                            No image
                          </div>
                        )}

                        <div className="max-w-56">
                          <p className="truncate font-semibold text-zinc-900">
                            {product.name}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {product.categoryName || "Uncategorized"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-medium text-zinc-800">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.stock > 0
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {product.stock > 0
                          ? `${product.stock} in stock`
                          : "Out of stock"}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          product.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/products/${product.id}/edit`}
                          title="Edit product"
                          className="rounded-lg bg-zinc-100 p-2 text-zinc-500 transition-colors hover:bg-orange-50 hover:text-app-orange"
                        >
                          <EditIcon className="size-4" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => onConfirm(product)}
                          title="Remove product"
                          className="rounded-lg bg-zinc-100 p-2 text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <XIcon className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
