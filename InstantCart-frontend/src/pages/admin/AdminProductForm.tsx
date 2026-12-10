import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeftIcon,
  ImagePlusIcon,
  LeafIcon,
  Loader2Icon,
  PackagePlusIcon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Loading from "../../components/Loading";
import api from "../../config/api";

interface Category {
  id: number;
  name: string;
  image: string | null;
}

interface ProductResponse {
  id: number;
  categoryId: number;
  categoryName: string;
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
}

interface ProductFormData {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  discountPercent: string;
  categoryId: string;
  unit: string;
  stock: string;
  isOrganic: boolean;
}

const initialForm: ProductFormData = {
  name: "",
  description: "",
  price: "",
  originalPrice: "",
  discountPercent: "0",
  categoryId: "",
  unit: "",
  stock: "",
  isOrganic: false,
};

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [existingImage, setExistingImage] = useState("");
  const [formData, setFormData] = useState<ProductFormData>(initialForm);

  const previewUrl = useMemo(() => {
    if (!imageFile) return existingImage;
    return URL.createObjectURL(imageFile);
  }, [imageFile, existingImage]);

  useEffect(() => {
    return () => {
      if (previewUrl && imageFile) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl, imageFile]);

  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      try {
        const categoryResponse = await api.get("/api/categories");
        const categoryData =
          categoryResponse.data?.data ?? categoryResponse.data;

        if (!Array.isArray(categoryData)) {
          throw new Error("Invalid category response");
        }

        if (active) {
          setCategories(categoryData);
        }

        if (isEdit && id) {
          const productResponse = await api.get(`/api/products/${id}`);
          const product: ProductResponse =
            productResponse.data?.data ?? productResponse.data;

          if (!product) {
            throw new Error("Product not found");
          }

          if (active) {
            setFormData({
              name: product.name ?? "",
              description: product.description ?? "",
              price: String(product.price ?? ""),
              originalPrice:
                product.originalPrice != null
                  ? String(product.originalPrice)
                  : "",
              discountPercent: String(product.discountPercent ?? 0),
              categoryId: String(product.categoryId ?? ""),
              unit: product.unit ?? "",
              stock: String(product.stock ?? 0),
              isOrganic: Boolean(product.isOrganic),
            });

            setExistingImage(product.image ?? "");
          }
        }
      } catch (error: any) {
        console.error("Product form loading error:", error);
        toast.error(
          error?.response?.data?.message ||
            error?.message ||
            "Failed to load product form",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    const price = Number(formData.price);
    const originalPrice = formData.originalPrice
      ? Number(formData.originalPrice)
      : 0;
    const stock = Number(formData.stock);
    const discountPercent = Number(formData.discountPercent);
    const categoryId = Number(formData.categoryId);

    if (!Number.isFinite(categoryId) || categoryId <= 0) {
      toast.error("Please select a valid category");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Price must be greater than zero");
      return;
    }

    if (!Number.isFinite(originalPrice) || originalPrice < 0) {
      toast.error("Enter a valid original price");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error("Stock must be a non-negative whole number");
      return;
    }

    if (
      !Number.isInteger(discountPercent) ||
      discountPercent < 0 ||
      discountPercent > 100
    ) {
      toast.error("Discount must be between 0 and 100");
      return;
    }

    setSaving(true);

    try {
      let finalImageUrl = existingImage;

      if (imageFile) {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(imageFile.type)) {
          toast.error("Only JPG, PNG and WebP images are allowed");
          return;
        }

        if (imageFile.size > 2 * 1024 * 1024) {
          toast.error("Image size must be less than 2 MB");
          return;
        }

        const uploadData = new FormData();
        uploadData.append("image", imageFile);

        const uploadResponse = await api.post(
          "/api/cloudinary/upload",
          uploadData,
        );

        const uploadResult = uploadResponse.data?.data ?? uploadResponse.data;
        finalImageUrl = uploadResult?.url ?? "";
      }

      if (!finalImageUrl) {
        toast.error("Please upload a product image");
        return;
      }

      const payload = {
        categoryId,
        name: formData.name.trim(),
        description: formData.description.trim(),
        price,
        originalPrice,
        discountPercent,
        image: finalImageUrl,
        unit: formData.unit.trim(),
        stock,
        isOrganic: formData.isOrganic,
      };

      if (isEdit && id) {
        await api.put(`/api/products/${id}`, payload);
        toast.success("Product updated successfully");
      } else {
        await api.post("/api/products", payload);
        toast.success("Product created successfully");
      }

      navigate("/admin/products");
    } catch (error: any) {
      console.error("Save product error:", error);
      toast.error(error?.response?.data?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 hover:bg-zinc-50 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/5";

  const labelClass = "mb-1.5 block text-xs font-normal text-zinc-500";

  if (loading) return <Loading />;

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Link
            to="/admin/products"
            aria-label="Back to products"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-zinc-200/70 bg-white text-zinc-600 transition-all duration-200 hover:border-zinc-300/80 hover:bg-zinc-50 active:scale-95"
          >
            <ArrowLeftIcon className="size-4 stroke-[1.75]" />
          </Link>

          <div>
            <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h1>
            <p className="mt-0.5 text-xs font-normal text-zinc-400 sm:text-sm">
              {isEdit
                ? "Update product pricing, stock, and storefront details."
                : "Create a new product listing for your InstantCart catalog."}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-zinc-200/60 bg-white"
      >
        <div className="space-y-6 p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="name" className={labelClass}>
                Product Name
              </label>
              <input
                id="name"
                required
                type="text"
                placeholder="e.g. Organic Alphonso Mangoes"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="categoryId" className={labelClass}>
                Category
              </label>
              <select
                id="categoryId"
                required
                value={formData.categoryId}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    categoryId: e.target.value,
                  })
                }
                className={inputClass}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="price" className={labelClass}>
                Selling Price (₹)
              </label>
              <input
                id="price"
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    price: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="originalPrice" className={labelClass}>
                Original Price (₹)
              </label>
              <input
                id="originalPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    originalPrice: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="discountPercent" className={labelClass}>
                Discount (%)
              </label>
              <input
                id="discountPercent"
                type="number"
                min="0"
                max="100"
                step="1"
                placeholder="0"
                value={formData.discountPercent}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    discountPercent: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="unit" className={labelClass}>
                Unit
              </label>
              <input
                id="unit"
                required
                type="text"
                placeholder="e.g. kg, 500g, piece, liter"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    unit: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="stock" className={labelClass}>
                Available Stock
              </label>
              <input
                id="stock"
                required
                type="number"
                min="0"
                step="1"
                placeholder="0"
                value={formData.stock}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    stock: e.target.value,
                  })
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Product Image</label>

            <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 p-4 sm:flex-row sm:items-center">
              <div className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200/70 bg-white">
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Product preview"
                      className="size-full object-contain p-1.5"
                    />
                    {imageFile && (
                      <button
                        type="button"
                        onClick={() => setImageFile(null)}
                        aria-label="Remove selected image"
                        className="absolute top-1 right-1 flex size-6 cursor-pointer items-center justify-center rounded-full bg-zinc-800/70 text-white transition-colors hover:bg-rose-500"
                      >
                        <XIcon className="size-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <ImagePlusIcon className="size-6 stroke-[1.5] text-zinc-300" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs font-normal text-zinc-500 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-xs file:font-medium file:text-emerald-700 file:transition-colors hover:file:bg-emerald-100/80"
                />
                <p className="text-xs font-normal text-zinc-400">
                  Supported formats: JPG, PNG, or WebP. Maximum file size 2 MB.
                </p>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="description" className={labelClass}>
              Description
            </label>
            <textarea
              id="description"
              required
              rows={4}
              placeholder="Write a clear description of the product, origin, or freshness details..."
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              className="w-full resize-none rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 py-3 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 hover:bg-zinc-50 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/5"
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-100/80 bg-emerald-50/40 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/80">
                <LeafIcon className="size-4.5 stroke-[1.75]" />
              </div>
              <div>
                <label
                  htmlFor="isOrganic"
                  className="block cursor-pointer text-sm font-medium text-zinc-800"
                >
                  Organic Product
                </label>
                <p className="text-xs font-normal text-zinc-400">
                  Highlight this item with an organic badge on the storefront.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              id="isOrganic"
              checked={formData.isOrganic}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isOrganic: e.target.checked,
                })
              }
              className="size-4.5 shrink-0 cursor-pointer rounded border-zinc-300 accent-emerald-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 bg-zinc-50/50 px-5 py-4 sm:px-7">
          <Link
            to="/admin/products"
            className="rounded-full border border-zinc-200/80 bg-white px-5 py-2 text-sm font-medium text-zinc-500 transition-colors duration-200 hover:bg-zinc-50"
          >
            Cancel
          </Link>

          <button
            disabled={saving}
            type="submit"
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600/90 px-6 py-2 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            {saving ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <PackagePlusIcon className="size-4 stroke-[1.75]" />
                {isEdit ? "Update Product" : "Save Product"}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
