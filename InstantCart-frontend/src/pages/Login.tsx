import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import logo from "../assets/Logo.png";

interface LoginLocationState {
  email?: string;
}

const GROCERY_LOGIN_IMAGE =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80";

function Login() {
  const location = useLocation();
  const locationState = location.state as LoginLocationState | null;

  const [email, setEmail] = useState(locationState?.email ?? "");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email.trim().toLowerCase(), password);
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };

      toast.error(err.response?.data?.message || err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-lg border border-zinc-300 bg-white px-3.5 text-sm text-zinc-800 placeholder:text-zinc-400 outline-none focus:border-[#0B6B6B] focus:ring-2 focus:ring-[#0B6B6B]/15 transition-all";

  const labelClass = "mb-1.5 block text-xs font-medium text-zinc-600";

  return (
    <main className="min-h-screen w-full bg-[#F7F9FA] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      {/* Soft Teal Framed Container */}
      <div className="relative w-full max-w-5xl rounded-[28px] bg-[#0B6B6B] p-4 sm:p-8 lg:p-11 shadow-[0_24px_60px_-20px_rgba(11,107,107,0.28)] overflow-hidden">
        {/* Decorative Pastel Peach Blob (Top Left) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-16 h-64 w-64 rounded-full bg-[#FDD5D2]"
        />

        {/* Inner Split Card */}
        <div className="relative z-10 grid overflow-hidden rounded-2xl bg-white shadow-lg lg:grid-cols-[0.98fr_1.02fr] lg:min-h-[620px]">
          {/* Left: Clean White Login Form */}
          <section className="flex flex-col justify-center px-6 py-9 sm:px-10 lg:px-11">
            <div className="w-full max-w-sm mx-auto">
              {/* Brand */}
              <Link
                to="/"
                className="mb-6 inline-flex items-center gap-2.5 group"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-[#FDD5D2]/70 p-1.5">
                  <img
                    src={logo}
                    alt="InstantCart"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="text-base font-bold tracking-tight text-[#0B6B6B]">
                  InstantCart
                </span>
              </Link>

              {/* Heading */}
              <div className="mb-6">
                <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[#1E242B]">
                  Welcome back
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Sign in to continue shopping with InstantCart.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email */}
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-xs font-medium text-zinc-600"
                    >
                      Password
                    </label>
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-[#0B6B6B] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      className={`${inputClass} pr-10`}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#0B6B6B] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="
                    mt-2 flex h-11 w-full items-center justify-center gap-2
                    rounded-lg
                    bg-[#1E242B] hover:bg-[#11151A]
                    text-sm font-semibold text-white
                    active:scale-[0.99]
                    transition-all cursor-pointer
                    disabled:cursor-not-allowed disabled:opacity-60
                  "
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </button>
              </form>

              {/* Register Link */}
              <p className="mt-6 text-center text-xs sm:text-sm text-zinc-500">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-[#0B6B6B] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </section>

          {/* Right: Bright Grocery Image + Pastel Peach Corner Accent */}
          <section className="relative hidden lg:block bg-[#F3F6F6] overflow-hidden">
            <img
              src={GROCERY_LOGIN_IMAGE}
              alt="Fresh groceries and produce"
              className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

            {/* Pastel Peach Organic Corner Wave */}
            <div className="absolute -bottom-10 -right-10 flex h-56 w-80 flex-col items-end justify-center rounded-tl-[130px] bg-[#FDD5D2] pr-14 pb-8 pl-12 text-right">
              <p className="text-2xl font-bold leading-snug tracking-tight text-[#1E242B]">
                Fresh groceries,
                <span className="block">right at your door</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Login;
