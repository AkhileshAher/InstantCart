import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Address } from "../types";
import { MapPinIcon, PlusIcon } from "lucide-react";
import Loading from "../components/Loading";
import AddressCard from "../components/AddressCard";
import AddressForm from "../components/AddressForm";
import api from "../config/api";
import toast from "react-hot-toast";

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
    <div className="min-h-screen bg-app-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-semibold text-app-green">
            My Addresses
          </h1>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="px-4 py-2 bg-app-green text-white text-sm font-semibold rounded-xl hover:bg-app-green-light transition-colors flex items-center gap-2"
          >
            <PlusIcon className="size-4" />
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
          <div className="text-center py-16">
            <MapPinIcon className="size-16 text-app-border mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-app-green mb-2">
              No addresses saved
            </h2>
            <p className="text-sm text-app-text-light">
              Add an address for faster checkout
            </p>
          </div>
        ) : (
          <div className="space-y-4">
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
