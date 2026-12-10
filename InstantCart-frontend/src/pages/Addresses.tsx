import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Address } from "../types";
import { MapPinIcon, PlusIcon } from "lucide-react";
import toast from "react-hot-toast";

import Loading from "../components/Loading";
import AddressCard from "../components/AddressCard";
import AddressForm from "../components/AddressForm";
import api from "../config/api";

function Addresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    label: "",
    addressLine: "",
    city: "",
    state: "",
    zip: "",
    isDefault: false,
  });

  const resetForm = () => {
    setForm({
      label: "",
      addressLine: "",
      city: "",
      state: "",
      zip: "",
      isDefault: false,
    });
    setShowForm(false);
    setEditingId(null);
  };

  const getLocation = (retries = 3): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      const attempt = () => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
          },
          (error) => {
            if (retries > 0) {
              retries--;
              setTimeout(attempt, 1000);
            } else {
              reject(new Error(error.message || "Failed to get location"));
            }
          },
          {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000,
          },
        );
      };

      attempt();
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const coords = await getLocation();

      const payload = {
        ...form,
        ...coords,
      };

      if (editingId !== null) {
        const response = await api.put(`/api/addresses/${editingId}`, payload);

        const updatedAddress: Address = response.data.data;

        setAddresses((prev) =>
          prev.map((address) =>
            address.id === editingId ? updatedAddress : address,
          ),
        );

        toast.success("Address updated successfully!");
      } else {
        const response = await api.post("/api/addresses", payload);

        const newAddress: Address = response.data.data;

        setAddresses((prev) => [...prev, newAddress]);

        toast.success("Address added successfully!");
      }

      resetForm();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to save address",
      );
    }
  };

  const onEditHandler = (add: Address) => {
    setForm({
      label: add.label ?? "",
      addressLine: add.addressLine,
      city: add.city,
      state: add.state ?? "",
      zip: add.zip,
      isDefault: add.isDefault,
    });

    setEditingId(add.id);
    setShowForm(true);
  };

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await api.get("/api/addresses");
        setAddresses(response.data.data ?? []);
      } catch (error: any) {
        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Failed to fetch addresses",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFBFB] text-zinc-700">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-medium tracking-tight text-zinc-800 sm:text-2xl">
              My Addresses
            </h1>
            <p className="mt-1 text-xs font-normal text-zinc-400 sm:text-sm">
              Manage your saved delivery locations for faster checkout.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-emerald-600/90 px-4 py-2 text-xs font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 sm:text-sm"
          >
            <PlusIcon className="size-4 stroke-[1.75]" />
            Add Address
          </button>
        </div>

        {showForm && (
          <AddressForm
            resetForm={resetForm}
            handleSubmit={handleSubmit}
            form={form}
            setForm={setForm}
            editingId={editingId}
          />
        )}

        {loading ? (
          <Loading />
        ) : addresses.length === 0 ? (
          <div className="rounded-2xl border border-zinc-200/60 bg-white px-4 py-16 text-center">
            <div className="mx-auto mb-3.5 flex size-12 items-center justify-center rounded-2xl bg-zinc-50 text-zinc-300 ring-1 ring-zinc-100">
              <MapPinIcon className="size-6 stroke-[1.5]" />
            </div>

            <h2 className="text-base font-medium text-zinc-700">
              No addresses saved
            </h2>

            <p className="mt-1 text-sm font-normal text-zinc-400">
              Add an address for faster checkout.
            </p>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
              className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200/70 transition-all duration-200 hover:bg-emerald-100/70 active:scale-95"
            >
              <PlusIcon className="size-3.5 stroke-[1.75]" />
              Add your first address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                addr={addr}
                onEditHandler={onEditHandler}
                onDelete={(id) =>
                  setAddresses((prev) =>
                    prev.filter((address) => address.id !== id),
                  )
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Addresses;
