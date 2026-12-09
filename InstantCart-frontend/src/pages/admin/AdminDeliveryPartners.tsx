import { useCallback, useEffect, useState, type FormEvent } from "react";
import { PlusIcon, XIcon, TruckIcon, PhoneIcon, MailIcon } from "lucide-react";
import Loading from "../../components/Loading";
import api from "../../config/api";
import toast from "react-hot-toast";

interface DeliveryPartner {
  id: number;
  name: string;
  email: string;
  phone: string;
  vehicleType: string;
  isActive: boolean;
}

interface DeliveryPartnerForm {
  name: string;
  email: string;
  password: string;
  phone: string;
  vehicleType: string;
}

const initialForm: DeliveryPartnerForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  vehicleType: "bike",
};

const unwrapData = <T,>(response: any): T => {
  return response?.data?.data ?? response?.data;
};

export default function AdminDeliveryPartners() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [form, setForm] = useState<DeliveryPartnerForm>(initialForm);

  const fetchPartners = useCallback(async () => {
    try {
      const response = await api.get("/api/admin/delivery-partners");
      const data = unwrapData<DeliveryPartner[]>(response);

      setPartners(Array.isArray(data) ? data : []);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to load delivery partners",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (saving) return;

    setSaving(true);

    try {
      const response = await api.post("/api/admin/delivery-partners", form);

      const createdPartner = unwrapData<DeliveryPartner>(response);

      if (createdPartner?.id) {
        setPartners((previous) => [createdPartner, ...previous]);
      } else {
        await fetchPartners();
      }

      toast.success("Delivery partner onboarded successfully!");
      setShowForm(false);
      setForm(initialForm);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to create delivery partner",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (partner: DeliveryPartner) => {
    if (togglingId !== null) return;

    setTogglingId(partner.id);

    try {
      // Backend toggles the current status. No query parameter is required.
      await api.patch(`/api/admin/delivery-partners/${partner.id}/active`);

      setPartners((previous) =>
        previous.map((item) =>
          item.id === partner.id ? { ...item, isActive: !item.isActive } : item,
        ),
      );

      toast.success(
        partner.isActive
          ? "Partner deactivated successfully"
          : "Partner activated successfully",
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to update partner status",
      );
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">
            Delivery Partners
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your delivery team.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 rounded-xl bg-app-green px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-app-green-light"
        >
          <PlusIcon className="size-4" />
          Add Partner
        </button>
      </div>

      {partners.length === 0 ? (
        <div className="rounded-2xl border border-app-border bg-white py-16 text-center">
          <TruckIcon className="mx-auto mb-3 size-12 text-app-border" />
          <p className="mb-1 text-lg font-semibold text-zinc-900">
            No delivery partners
          </p>
          <p className="text-sm text-zinc-500">
            Onboard your first partner to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="space-y-3 rounded-2xl border border-app-border bg-white p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-app-green">
                    <span className="text-sm font-semibold text-white">
                      {partner.name?.charAt(0)?.toUpperCase() || "D"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {partner.name}
                    </p>
                    <p className="text-xs capitalize text-zinc-500">
                      {partner.vehicleType || "Vehicle not specified"}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                    partner.isActive
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {partner.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="space-y-1.5 text-sm text-zinc-600">
                <p className="flex items-center gap-2 break-all">
                  <MailIcon className="size-3.5 shrink-0 text-zinc-400" />
                  {partner.email || "—"}
                </p>
                <p className="flex items-center gap-2">
                  <PhoneIcon className="size-3.5 shrink-0 text-zinc-400" />
                  {partner.phone || "—"}
                </p>
              </div>

              <button
                type="button"
                disabled={togglingId === partner.id}
                onClick={() => toggleActive(partner)}
                className={`w-full rounded-lg py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  partner.isActive
                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                    : "bg-green-50 text-green-600 hover:bg-green-100"
                }`}
              >
                {togglingId === partner.id
                  ? "Updating..."
                  : partner.isActive
                    ? "Deactivate"
                    : "Activate"}
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <>
          <div
            className="fixed inset-0 z-50 bg-app-cream/80 backdrop-blur"
            onClick={() => !saving && setShowForm(false)}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            <form
              onSubmit={handleSubmit}
              className="my-auto w-full max-w-lg animate-fade-in rounded-2xl bg-white p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-app-green">
                  Onboard Delivery Partner
                </h2>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-2 hover:bg-app-cream"
                >
                  <XIcon className="size-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-app-green">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-xl border border-app-border px-4 py-2.5 text-sm outline-none focus:border-app-green"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-app-green">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full rounded-xl border border-app-border px-4 py-2.5 text-sm outline-none focus:border-app-green"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-app-green">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      className="w-full rounded-xl border border-app-border px-4 py-2.5 text-sm outline-none focus:border-app-green"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-app-green">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className="w-full rounded-xl border border-app-border px-4 py-2.5 text-sm outline-none focus:border-app-green"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-app-green">
                      Vehicle Type
                    </label>
                    <select
                      value={form.vehicleType}
                      onChange={(e) =>
                        setForm({ ...form, vehicleType: e.target.value })
                      }
                      className="w-full rounded-xl border border-app-border bg-white px-4 py-2.5 text-sm outline-none focus:border-app-green"
                    >
                      <option value="bike">Bike</option>
                      <option value="scooter">Scooter</option>
                      <option value="car">Car</option>
                    </select>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-6 w-full rounded-xl bg-app-green py-3 font-semibold text-white transition-colors hover:bg-app-green-light disabled:opacity-60"
              >
                {saving ? "Creating..." : "Create Partner"}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
