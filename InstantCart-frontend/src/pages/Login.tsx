import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import logo from "../assets/Logo.png";

interface LoginLocationState {
  email?: string;
}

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

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4 lg:p-8">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl overflow-hidden flex">
        {/* Branding panel */}
        <div className="hidden lg:block lg:w-[42%] relative">
          <img
            src={logo}
            alt="InstantCart"
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-black/35" />

          <div className="absolute inset-0 flex flex-col justify-end p-10 text-white">
            <div className="mb-3 inline-flex items-center gap-2">
              <ShieldCheck size={20} />
              <span className="text-sm font-medium">
                Secure Shopping Experience
              </span>
            </div>

            <h1 className="text-4xl font-semibold leading-tight">
              Welcome back
            </h1>

            <p className="mt-4 text-white/80 max-w-sm leading-relaxed">
              Sign in to access your orders, manage your account, and continue
              shopping with InstantCart.
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="w-full lg:w-[58%] px-6 py-10 sm:px-10 lg:px-14 flex items-center">
          <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto">
            {/* Header */}
            <div className="mb-8">
              <div className="mb-6 flex items-center gap-2 lg:hidden">
                <img
                  src={logo}
                  alt="InstantCart"
                  className="h-10 w-10 rounded-xl object-cover"
                />
                <span className="text-lg font-bold text-slate-900">
                  InstantCart
                </span>
              </div>

              <p className="text-sm font-medium text-indigo-500">
                Welcome back to InstantCart
              </p>

              <h2 className="text-3xl sm:text-4xl font-semibold text-gray-900 mt-2">
                Sign in to your account
              </h2>

              <p className="text-sm text-gray-500 mt-3">
                Enter your email and password to continue.
              </p>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email address
              </label>

              <div className="flex items-center h-12 px-4 border border-gray-200 rounded-xl bg-gray-50 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 transition">
                <Mail size={18} className="text-gray-400 mr-3 shrink-0" />

                <input
                  id="email"
                  type="email"
                  value={email}
                  placeholder="you@example.com"
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-indigo-500 hover:text-indigo-600"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center h-12 px-4 border border-gray-200 rounded-xl bg-gray-50 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10 transition">
                <LockKeyhole
                  size={18}
                  className="text-gray-400 mr-3 shrink-0"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  placeholder="Enter your password"
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder:text-gray-400"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full h-12 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>

            {/* Registration link */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <p className="text-center text-sm text-gray-500">
                Don't have an account?
                <Link
                  to="/register"
                  className="ml-1 text-indigo-500 font-medium hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-400">
              <ShieldCheck size={15} />
              Your account is protected by secure authentication.
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
