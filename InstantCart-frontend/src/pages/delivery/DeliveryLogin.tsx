import { Eye, EyeOff, Loader2, Truck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../../context/AuthContext";
import Loading from "../../components/Loading";

const DELIVERY_HERO_IMAGE =
  "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=1000&q=80";

const getErrorMessage = (error: any): string => {
  const data = error?.response?.data;
  if (typeof data === "string" && data) return data;
  return data?.message || error?.message || "Login failed";
};

export default function DeliveryLogin() {
  const { deliveryPartner, deliveryLogin, loading: authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (authLoading) return <Loading />;
  if (deliveryPartner) return <Navigate to="/delivery" replace />;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await deliveryLogin(email.trim(), password);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 hover:bg-zinc-50 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/5";

  const labelClass = "mb-1.5 block text-xs font-normal text-zinc-500";

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#FAFBFB] p-4 sm:p-6 lg:p-10">
      <div className="relative w-full max-w-5xl overflow-hidden rounded-[28px] border border-emerald-100/80 bg-emerald-50/60 p-3.5 shadow-[0_20px_50px_-24px_rgba(16,185,129,0.14)] sm:p-7 lg:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-orange-100/60 blur-2xl"
        />

        <div className="relative z-10 grid overflow-hidden rounded-2xl border border-zinc-200/60 bg-white shadow-xs lg:min-h-[580px] lg:grid-cols-[0.98fr_1.02fr]">
          <section className="flex flex-col justify-center px-6 py-9 sm:px-10 lg:px-12">
            <div className="mx-auto w-full max-w-sm">
              <Link
                to="/"
                className="group mb-7 inline-flex items-center gap-2.5"
              >
                <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/80 transition-colors duration-200 group-hover:bg-emerald-100/70">
                  <Truck className="size-4 stroke-[1.75]" />
                </span>
                <span className="text-sm font-medium tracking-tight text-zinc-700">
                  InstantCart Delivery
                </span>
              </Link>

              <div className="mb-7">
                <h1 className="text-2xl font-medium tracking-tight text-zinc-800 sm:text-[26px]">
                  Partner Sign In
                </h1>
                <p className="mt-1.5 text-sm font-normal text-zinc-400">
                  Sign in to manage your assigned deliveries.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="delivery-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="delivery-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="delivery-password" className={labelClass}>
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="delivery-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`${inputClass} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 transition-colors duration-200 hover:text-emerald-600"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4 stroke-[1.75]" />
                      ) : (
                        <Eye className="size-4 stroke-[1.75]" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600/90 text-sm font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    "Log In"
                  )}
                </button>
              </form>

              <p className="mt-7 text-center text-xs font-normal text-zinc-400 sm:text-sm">
                Looking to shop instead?{" "}
                <Link
                  to="/login"
                  className="font-medium text-emerald-600 transition-colors hover:text-emerald-700 hover:underline"
                >
                  Customer Login
                </Link>
              </p>
            </div>
          </section>

          <section className="relative hidden overflow-hidden bg-zinc-50 lg:block">
            <img
              src={DELIVERY_HERO_IMAGE}
              alt="Delivery partner handing over fresh groceries"
              className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 via-transparent to-transparent" />

            <div className="absolute -bottom-10 -right-10 flex h-52 w-76 flex-col items-end justify-center rounded-tl-[120px] bg-orange-50/95 pr-14 pb-8 pl-12 text-right backdrop-blur-xs">
              <p className="text-xl font-medium leading-snug tracking-tight text-zinc-700">
                Delivering smiles,
                <span className="block text-emerald-700/80">right on time</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
