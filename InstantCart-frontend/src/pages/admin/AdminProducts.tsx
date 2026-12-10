import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  EditIcon,
  ImageIcon,
  LeafIcon,
  PackageIcon,
  PlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Loading from "../../components/Loading";
import Alert from "../../components/Alert";
import api from "../../config/api";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState<
    "all" | "in_stock" | "out_of_stock"
  >("all");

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

  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.stock > 0).length;
    const outOfStock = products.length - inStock;
    return { total: products.length, inStock, outOfStock };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesStock =
        stockFilter === "all" ||
        (stockFilter === "in_stock" && product.stock > 0) ||
        (stockFilter === "out_of_stock" && product.stock <= 0);

      const matchesSearch =
        !q ||
        product.name?.toLowerCase().includes(q) ||
        (product.categoryName || "").toLowerCase().includes(q);

      return matchesStock && matchesSearch;
    });
  }, [products, searchQuery, stockFilter]);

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/20 p-4 backdrop-blur-xs">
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

      <div className="w-full min-w-0 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
              Products
            </h1>
            <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
              Manage your store catalog, pricing, and inventory levels.
            </p>
          </div>

          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-600/90 px-4 py-2 text-xs font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 sm:text-sm"
          >
            <PlusIcon className="size-4 stroke-[1.75]" />
            Add Product
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-emerald-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">
                Total Products
              </p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.total}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
              <PackageIcon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-teal-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">In Stock</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.inStock}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50/80 text-teal-600 ring-1 ring-teal-100/70">
              <CheckCircle2Icon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-rose-200/70 sm:p-5">
            <div>
              <p className="text-xs font-normal text-zinc-400">Out of Stock</p>
              <p className="mt-1 text-2xl font-medium text-zinc-800">
                {stats.outOfStock}
              </p>
            </div>
            <div className="flex size-10 items-center justify-center rounded-xl bg-rose-50/80 text-rose-500 ring-1 ring-rose-100/70">
              <AlertTriangleIcon className="size-4.5 stroke-[1.75]" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 stroke-[1.75] text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product name or category..."
              className="h-10 w-full rounded-full border border-zinc-200/70 bg-white pl-10 pr-4 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-500/5"
            />
          </div>

          <div className="inline-flex w-fit items-center gap-1 rounded-full border border-zinc-200/60 bg-white p-1">
            {(
              [
                { key: "all", label: "All" },
                { key: "in_stock", label: "In Stock" },
                { key: "out_of_stock", label: "Out of Stock" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStockFilter(tab.key)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  stockFilter === tab.key
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                    : "text-zinc-500 hover:text-zinc-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-zinc-200/60 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-4 sm:px-6">
            <p className="text-sm font-medium text-zinc-800">
              Product Catalog
              <span className="ml-2 rounded-full bg-orange-50/80 px-2.5 py-0.5 text-xs font-medium text-orange-600">
                {filteredProducts.length}
              </span>
            </p>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[700px] whitespace-nowrap text-left text-sm">
              <thead className="bg-zinc-50/70 text-xs font-medium text-zinc-400">
                <tr>
                  <th className="px-6 py-3.5">Product</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5">Stock</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-zinc-100">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-14 text-center text-zinc-400"
                    >
                      <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-300 ring-1 ring-zinc-100">
                        <PackageIcon className="size-6 stroke-[1.5]" />
                      </div>
                      <p className="font-medium text-zinc-700">
                        {products.length === 0
                          ? "No products found"
                          : "No matching products"}
                      </p>
                      <p className="mt-1 text-xs font-normal text-zinc-400">
                        {products.length === 0
                          ? "Add your first product to get started."
                          : "Try adjusting your search or stock filter."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => (
                    <tr
                      key={product.id}
                      className="transition-colors duration-150 hover:bg-zinc-50/60"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          {product.image ? (
                            <div className="size-11 shrink-0 overflow-hidden rounded-xl border border-zinc-200/60 bg-zinc-50/70 p-1">
                              <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                className="size-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200/60 bg-zinc-50 text-zinc-300">
                              <ImageIcon className="size-4.5 stroke-[1.5]" />
                            </div>
                          )}

                          <div className="max-w-56 min-w-0">
                            <p className="truncate font-medium text-zinc-700">
                              {product.name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-xs font-normal text-zinc-400">
                              <span className="truncate">
                                {product.categoryName || "Uncategorized"}
                              </span>
                              {product.isOrganic && (
                                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-emerald-50/80 px-2 py-0.5 text-[10px] font-medium text-emerald-600">
                                  <LeafIcon className="size-2.5" />
                                  Organic
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium text-zinc-700">
                          {formatPrice(product.price)}
                        </p>
                        {product.unit && (
                          <p className="text-[11px] font-normal text-zinc-400">
                            per {product.unit}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            product.stock > 0
                              ? "bg-emerald-50/80 text-emerald-700 ring-1 ring-emerald-100"
                              : "bg-rose-50/80 text-rose-600 ring-1 ring-rose-100"
                          }`}
                        >
                          {product.stock > 0
                            ? `${product.stock} in stock`
                            : "Out of stock"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                            product.isActive
                              ? "bg-emerald-50/80 text-emerald-700"
                              : "bg-zinc-100 text-zinc-500"
                          }`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${
                              product.isActive
                                ? "bg-emerald-400"
                                : "bg-zinc-400"
                            }`}
                          />
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/admin/products/${product.id}/edit`}
                            title="Edit product"
                            aria-label={`Edit ${product.name}`}
                            className="flex size-8 items-center justify-center rounded-lg border border-zinc-200/70 bg-white text-zinc-500 transition-colors duration-200 hover:border-orange-200 hover:bg-orange-50/70 hover:text-orange-600"
                          >
                            <EditIcon className="size-3.5 stroke-[1.75]" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => onConfirm(product)}
                            title="Remove product"
                            aria-label={`Remove ${product.name}`}
                            className="flex size-8 cursor-pointer items-center justify-center rounded-lg border border-zinc-200/70 bg-white text-zinc-500 transition-colors duration-200 hover:border-rose-200 hover:bg-rose-50/70 hover:text-rose-600"
                          >
                            <XIcon className="size-3.5 stroke-[1.75]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-zinc-100 px-4 py-2 text-center text-[11px] font-normal text-zinc-400 sm:hidden">
            Swipe horizontally to view all product details
          </div>
        </div>
      </div>
    </>
  );
}
