import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  BikeIcon,
  CarIcon,
  CheckCircle2Icon,
  Loader2Icon,
  MailIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  TruckIcon,
  UserCheckIcon,
  UsersIcon,
  UserXIcon,
  XIcon,
} from "lucide-react";
import toast from "react-hot-toast";

import Loading from "../../components/Loading";
import api from "../../config/api";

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

const getVehicleIcon = (vehicleType: string) => {
  const normalized = vehicleType?.toLowerCase() || "";
  if (normalized === "car") return CarIcon;
  if (normalized === "bike" || normalized === "scooter") return BikeIcon;
  return TruckIcon;
};

export default function AdminDeliveryPartners() {
  const [partners, setPartners] = useState<DeliveryPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [form, setForm] = useState<DeliveryPartnerForm>(initialForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "inactive"
  >("all");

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

  useEffect(() => {
    if (!showForm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) {
        setShowForm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showForm, saving]);

  const stats = useMemo(() => {
    const active = partners.filter((p) => p.isActive).length;
    const inactive = partners.length - active;
    return { total: partners.length, active, inactive };
  }, [partners]);

  const filteredPartners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return partners.filter((partner) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && partner.isActive) ||
        (statusFilter === "inactive" && !partner.isActive);

      const matchesSearch =
        !q ||
        partner.name?.toLowerCase().includes(q) ||
        partner.email?.toLowerCase().includes(q) ||
        partner.phone?.toLowerCase().includes(q) ||
        partner.vehicleType?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [partners, searchQuery, statusFilter]);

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

  const inputClass =
    "h-11 w-full rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 hover:bg-zinc-50 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/5";

  if (loading) return <Loading />;

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
            Delivery Partners
          </h1>
          <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
            Onboard, monitor, and manage your InstantCart delivery fleet.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600/90 px-4 py-2 text-xs font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 sm:text-sm"
        >
          <PlusIcon className="size-4 stroke-[1.75]" />
          Add Partner
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-4">
        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-emerald-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">Total Fleet</p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.total}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70">
            <UsersIcon className="size-4.5 stroke-[1.75]" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-teal-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">Active Partners</p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.active}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50/80 text-teal-600 ring-1 ring-teal-100/70">
            <UserCheckIcon className="size-4.5 stroke-[1.75]" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white p-4 transition-colors duration-200 hover:border-orange-200/70 sm:p-5">
          <div>
            <p className="text-xs font-normal text-zinc-400">
              Inactive Partners
            </p>
            <p className="mt-1 text-2xl font-medium text-zinc-800">
              {stats.inactive}
            </p>
          </div>
          <div className="flex size-10 items-center justify-center rounded-xl bg-orange-50/80 text-orange-500 ring-1 ring-orange-100/70">
            <UserXIcon className="size-4.5 stroke-[1.75]" />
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
            placeholder="Search by name, email, phone or vehicle..."
            className="h-10 w-full rounded-full border border-zinc-200/70 bg-white pl-10 pr-4 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-500/5"
          />
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-full border border-zinc-200/60 bg-white p-1">
          {(["all", "active", "inactive"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-all duration-200 ${
                statusFilter === tab
                  ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70"
                  : "text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {filteredPartners.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200/60 bg-white px-4 py-16 text-center">
          <div className="mx-auto mb-3.5 flex size-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-300 ring-1 ring-zinc-100">
            <TruckIcon className="size-6 stroke-[1.5]" />
          </div>
          <p className="text-base font-medium text-zinc-700">
            {partners.length === 0
              ? "No delivery partners yet"
              : "No matching partners found"}
          </p>
          <p className="mt-1 text-sm font-normal text-zinc-400">
            {partners.length === 0
              ? "Onboard your first partner to start fulfilling deliveries."
              : "Try adjusting your search query or status filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredPartners.map((partner) => {
            const VehicleIcon = getVehicleIcon(partner.vehicleType);
            const isToggling = togglingId === partner.id;

            return (
              <div
                key={partner.id}
                className="flex flex-col justify-between space-y-4 rounded-2xl border border-zinc-200/60 bg-white p-5 transition-colors duration-200 hover:border-emerald-200/70"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-medium text-emerald-700 ring-1 ring-emerald-100/80">
                        {partner.name?.charAt(0)?.toUpperCase() || "D"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-800">
                          {partner.name}
                        </p>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-normal capitalize text-zinc-400">
                          <VehicleIcon className="size-3.5 stroke-[1.75] text-orange-400" />
                          {partner.vehicleType || "Vehicle not specified"}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        partner.isActive
                          ? "bg-emerald-50/80 text-emerald-700"
                          : "bg-rose-50/80 text-rose-600"
                      }`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${
                          partner.isActive ? "bg-emerald-400" : "bg-rose-400"
                        }`}
                      />
                      {partner.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="space-y-2 rounded-xl bg-zinc-50/70 p-3 text-xs font-normal text-zinc-500">
                    <p className="flex items-center gap-2.5 break-all">
                      <MailIcon className="size-3.5 shrink-0 stroke-[1.75] text-zinc-400" />
                      <span>{partner.email || "—"}</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <PhoneIcon className="size-3.5 shrink-0 stroke-[1.75] text-zinc-400" />
                      <span>{partner.phone || "—"}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isToggling}
                  onClick={() => toggleActive(partner)}
                  className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium transition-all duration-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
                    partner.isActive
                      ? "bg-rose-50/80 text-rose-600 hover:bg-rose-100/70"
                      : "bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100/70"
                  }`}
                >
                  {isToggling ? (
                    <>
                      <Loader2Icon className="size-3.5 animate-spin" />
                      Updating...
                    </>
                  ) : partner.isActive ? (
                    "Deactivate Partner"
                  ) : (
                    <>
                      <CheckCircle2Icon className="size-3.5 stroke-[1.75]" />
                      Activate Partner
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <>
          <div
            className="fixed inset-0 z-50 bg-zinc-900/20 backdrop-blur-xs"
            onClick={() => !saving && setShowForm(false)}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            <form
              onSubmit={handleSubmit}
              className="my-auto w-full max-w-lg animate-fade-in rounded-3xl border border-zinc-200/70 bg-white p-6 shadow-xl sm:p-7"
            >
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div>
                  <h2 className="text-lg font-medium text-zinc-800">
                    Onboard Delivery Partner
                  </h2>
                  <p className="mt-0.5 text-xs font-normal text-zinc-400">
                    Add a new rider to your InstantCart delivery team.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                  aria-label="Close modal"
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors duration-200 hover:bg-zinc-100 hover:text-zinc-600"
                >
                  <XIcon className="size-4.5 stroke-[1.75]" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-normal text-zinc-500">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter partner's full name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-normal text-zinc-500">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="partner@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-normal text-zinc-500">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Min. 6 characters"
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-normal text-zinc-500">
                      Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+919876543210"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-normal text-zinc-500">
                      Vehicle Type
                    </label>
                    <select
                      value={form.vehicleType}
                      onChange={(e) =>
                        setForm({ ...form, vehicleType: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="bike">Bike</option>
                      <option value="scooter">Scooter</option>
                      <option value="car">Car</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                  className="cursor-pointer rounded-full border border-zinc-200/80 px-5 py-2 text-sm font-medium text-zinc-500 transition-colors duration-200 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-emerald-600/90 px-6 py-2 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 disabled:opacity-55"
                >
                  {saving ? (
                    <>
                      <Loader2Icon className="size-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Partner"
                  )}
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
}