import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";
import Loading from "../../components/Loading";
import api from "../../config/api";
import toast from "react-hot-toast";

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

        // Confirm this path against your Cloudinary controller.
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

  if (loading) return <Loading />;

  return (
    <div className="overflow-hidden rounded-2xl border border-app-border bg-white shadow-sm">
      <div className="flex items-center gap-4 border-b border-app-border px-6 py-5">
        <Link
          to="/admin/products"
          className="rounded-lg bg-zinc-100 p-2 text-zinc-500 transition-colors hover:bg-zinc-200"
        >
          <ArrowLeftIcon className="size-5" />
        </Link>

        <h2 className="text-xl font-semibold text-zinc-900">
          {isEdit ? "Edit Product" : "New Product"}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Name
            </label>
            <input
              required
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Category
            </label>
            <select
              required
              value={formData.categoryId}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  categoryId: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Price (₹)
            </label>
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              value={formData.price}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  price: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Original Price (₹)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.originalPrice}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  originalPrice: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Discount (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={formData.discountPercent}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  discountPercent: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Unit
            </label>
            <input
              required
              type="text"
              placeholder="e.g. kg, piece, liter"
              value={formData.unit}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  unit: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Stock
            </label>
            <input
              required
              type="number"
              min="0"
              step="1"
              value={formData.stock}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  stock: e.target.value,
                })
              }
              className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Product Image
            </label>

            <div className="flex flex-wrap items-center gap-4">
              {previewUrl && (
                <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-app-cream">
                  <img
                    src={previewUrl}
                    alt="Product preview"
                    className="size-full object-cover"
                  />
                </div>
              )}

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all file:mr-4 file:rounded-lg file:border-0 file:bg-app-orange file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-orange-600"
              />
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              JPG, PNG or WebP. Maximum size 2 MB.
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-zinc-700">
              Description
            </label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              className="w-full resize-none rounded-lg border border-zinc-200 px-4 py-2.5 outline-none transition-all focus:border-app-green focus:ring-1 focus:ring-app-green"
            />
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="isOrganic"
              className="cursor-pointer text-sm font-medium text-zinc-700"
            >
              Organic
            </label>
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
              className="size-5 cursor-pointer rounded border-zinc-300 text-app-green focus:ring-app-green"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-app-border pt-6">
          <button
            disabled={saving}
            type="submit"
            className="rounded-lg bg-app-orange px-6 py-2.5 font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : isEdit ? "Update Product" : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
