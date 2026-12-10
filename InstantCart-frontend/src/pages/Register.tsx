import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import logo from "../assets/Logo.png";

const GROCERY_REGISTER_IMAGE =
  "https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1000&q=80";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    if (!normalizedName) {
      toast.error("Please enter your full name");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters");
      return;
    }

    if (!/^\+91[6-9]\d{9}$/.test(normalizedPhone)) {
      toast.error("Enter a valid Indian phone number with +91");
      return;
    }

    setLoading(true);

    try {
      await register(
        normalizedName,
        normalizedEmail,
        password,
        normalizedPhone,
      );

      toast.success("Account created successfully! Please sign in.");

      navigate("/login", {
        state: { email: normalizedEmail },
        replace: true,
      });
    } catch (error: unknown) {
      const err = error as {
        response?: { data?: { message?: string } };
        message?: string;
      };

      toast.error(
        err.response?.data?.message || err.message || "Registration failed",
      );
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
          {/* Left: Clean White Signup Form */}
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
                  Welcome to InstantCart
                </h1>
                <p className="mt-1 text-sm text-zinc-500">
                  Create your account to start shopping fresh.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* Full Name */}
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    className={inputClass}
                    required
                    maxLength={100}
                  />
                </div>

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

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+919876543210"
                    autoComplete="tel"
                    className={inputClass}
                    required
                  />
                </div>

                {/* Passwords */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="password" className={labelClass}>
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min. 8 chars"
                        autoComplete="new-password"
                        className={`${inputClass} pr-9`}
                        minLength={8}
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

                  <div>
                    <label htmlFor="confirmPassword" className={labelClass}>
                      Confirm password
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter"
                        autoComplete="new-password"
                        className={`${inputClass} pr-9`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#0B6B6B] transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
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
                      Creating account...
                    </>
                  ) : (
                    "Create an account"
                  )}
                </button>
              </form>

              {/* Login Link */}
              <p className="mt-6 text-center text-xs sm:text-sm text-zinc-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#0B6B6B] hover:underline"
                >
                  Login
                </Link>
              </p>
            </div>
          </section>

          {/* Right: Bright Grocery Image + Pastel Peach Corner Accent */}
          <section className="relative hidden lg:block bg-[#F3F6F6] overflow-hidden">
            <img
              src={GROCERY_REGISTER_IMAGE}
              alt="Fresh grocery bag filled with produce"
              className="h-full w-full object-cover"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

            {/* Pastel Peach Organic Corner Wave */}
            <div className="absolute -bottom-10 -right-10 flex h-56 w-80 flex-col items-end justify-center rounded-tl-[130px] bg-[#FDD5D2] pr-14 pb-8 pl-12 text-right">
              <p className="text-2xl font-bold leading-snug tracking-tight text-[#1E242B]">
                You are in the
                <span className="block">right place</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export default Register;