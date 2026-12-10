import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRightIcon,
  LogOutIcon,
  MapPinIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  ShieldIcon,
  ShoppingBasketIcon,
  TagIcon,
  UserIcon,
  XIcon,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/Logo.png";

type UserWithAvatar = {
  name?: string;
  email?: string;
  role?: string;
  avatar?: string;
  image?: string;
  photoURL?: string;
  city?: string;
};

function Navbar() {
  const { user: rawUser, logout } = useAuth();
  const user = rawUser as UserWithAvatar | null;
  const { cartCount, setIsCartOpen } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const navigate = useNavigate();

  const avatarSrc = user?.avatar || user?.image || user?.photoURL || "";
  const deliveryLocation = user?.city || "Select Location";

  useEffect(() => {
    setAvatarError(false);
  }, [avatarSrc]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchQuery("");
    closeMenus();
  };

  const handleLogout = async () => {
    closeMenus();
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isVendor = user?.role === "VENDOR";
  const isAdmin = user?.role === "ADMIN";

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors duration-200 ${
      isActive ? "text-emerald-700" : "text-zinc-500 hover:text-zinc-800"
    }`;

  const renderAvatarContent = (sizeClass = "text-sm") => {
    if (avatarSrc && !avatarError) {
      return (
        <img
          src={avatarSrc}
          alt={user?.name || "User avatar"}
          onError={() => setAvatarError(true)}
          className="h-full w-full object-cover"
        />
      );
    }

    if (user?.name) {
      return (
        <span
          className={`${sizeClass} select-none font-medium text-orange-700`}
        >
          {user.name.charAt(0).toUpperCase()}
        </span>
      );
    }

    return <UserIcon className="size-4.5 stroke-[1.75] text-orange-700" />;
  };

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200/60 bg-white/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3 sm:h-18 md:gap-6">
          <div className="flex shrink-0 items-center gap-3 md:gap-5">
            <Link
              to="/"
              onClick={closeMenus}
              className="group flex items-center gap-2.5"
            >
              <img
                src={logo}
                alt="InstantCart"
                className="h-9 w-9 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-10 sm:w-10"
              />
              <span className="text-lg font-medium tracking-tight text-zinc-800 sm:text-xl">
                InstantCart
              </span>
            </Link>

            <Link
              to="/addresses"
              onClick={closeMenus}
              className="group hidden items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3 transition-colors duration-200 hover:bg-zinc-50 md:flex"
            >
              <span className="flex size-8.5 items-center justify-center rounded-full bg-emerald-50/80 text-emerald-600 ring-1 ring-emerald-100/70 transition-colors duration-200 group-hover:bg-emerald-100/70">
                <MapPinIcon className="size-4 stroke-[1.75]" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] font-normal text-zinc-400">
                  Delivery to
                </span>
                <span className="max-w-32 truncate text-xs font-medium text-zinc-700">
                  {deliveryLocation}
                </span>
              </div>
            </Link>
          </div>

          <form
            onSubmit={handleSearch}
            className="hidden max-w-xl flex-1 sm:flex"
          >
            <div className="group relative w-full">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 stroke-[1.75] text-zinc-400 transition-colors duration-200 group-focus-within:text-emerald-600" />

              <input
                type="search"
                placeholder="Search products, categories or brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-zinc-200/70 bg-zinc-50/80 py-2.5 pl-10 pr-10 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 hover:bg-zinc-50 focus:border-emerald-300 focus:bg-white focus:ring-4 focus:ring-emerald-500/5"
              />

              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </div>
          </form>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <nav className="mr-2 hidden items-center gap-5 xl:flex">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/products" className={navLinkClass}>
                Products
              </NavLink>
              <NavLink
                to="/deals"
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-orange-600"
                      : "text-orange-500/90 hover:text-orange-600"
                  }`
                }
              >
                Deals
              </NavLink>
            </nav>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(true);
                closeMenus();
              }}
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative flex size-10 cursor-pointer items-center justify-center rounded-full bg-emerald-50/90 text-emerald-700 ring-1 ring-emerald-200/70 transition-all duration-200 hover:bg-emerald-100/80 active:scale-95"
            >
              <ShoppingBasketIcon className="size-4.5 stroke-[1.75]" />

              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-medium text-white ring-2 ring-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            <div className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen((prev) => !prev);
                    setMobileMenuOpen(false);
                  }}
                  aria-label="Open account menu"
                  aria-expanded={userMenuOpen}
                  className="relative flex size-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-orange-100/90 ring-1 ring-orange-200/70 transition-all duration-200 hover:ring-orange-300 active:scale-95"
                >
                  {renderAvatarContent("text-sm")}
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600/90 px-4 py-2 text-xs font-medium text-white shadow-xs transition-all duration-200 hover:bg-emerald-600 active:scale-95 sm:px-5 sm:text-sm"
                >
                  <UserIcon className="size-4 stroke-[1.75]" />
                  <span>Sign In</span>
                </Link>
              )}

              {user && userMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={closeMenus}
                  />

                  <div
                    role="menu"
                    className="animate-fade-in absolute right-0 top-full z-50 mt-2.5 w-72 rounded-2xl border border-zinc-200/70 bg-white py-2 shadow-lg shadow-zinc-900/5"
                  >
                    <div className="border-b border-zinc-100 px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-100/90 ring-1 ring-orange-200/70">
                          {renderAvatarContent("text-sm")}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-zinc-800">
                            {user.name || "User"}
                          </p>
                          <p className="truncate text-xs font-normal text-zinc-400">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      {user.role && (
                        <span className="mt-2.5 inline-block rounded-full bg-emerald-50/80 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-100">
                          {user.role}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 px-1.5 py-1.5">
                      <Link
                        to="/orders"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-normal text-zinc-600 transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-800"
                      >
                        <PackageIcon className="size-4 stroke-[1.75] text-zinc-400" />
                        My Orders
                      </Link>

                      <Link
                        to="/addresses"
                        onClick={closeMenus}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-normal text-zinc-600 transition-colors duration-150 hover:bg-zinc-50 hover:text-zinc-800"
                      >
                        <MapPinIcon className="size-4 stroke-[1.75] text-zinc-400" />
                        My Addresses
                      </Link>

                      {(isVendor || isAdmin) && (
                        <Link
                          to="/admin/products"
                          onClick={closeMenus}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-orange-600 transition-colors duration-150 hover:bg-orange-50/70"
                        >
                          <ShieldIcon className="size-4 stroke-[1.75] text-orange-500" />
                          {isAdmin ? "Admin Panel" : "Vendor Dashboard"}
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-zinc-100 px-1.5 pt-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-normal text-rose-500 transition-colors duration-150 hover:bg-rose-50/70 hover:text-rose-600"
                      >
                        <LogOutIcon className="size-4 stroke-[1.75]" />
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              aria-label={
                mobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setUserMenuOpen(false);
              }}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full text-zinc-600 transition-all duration-200 hover:bg-zinc-100/80 active:scale-95 xl:hidden"
            >
              {mobileMenuOpen ? (
                <XIcon className="size-5 stroke-[1.75]" />
              ) : (
                <MenuIcon className="size-5 stroke-[1.75]" />
              )}
            </button>
          </div>
        </div>

        <div className="pb-3 sm:hidden">
          <form onSubmit={handleSearch}>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 stroke-[1.75] text-zinc-400" />
              <input
                type="search"
                placeholder="Search products, categories or brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-zinc-200/70 bg-zinc-50/80 py-2 pl-10 pr-4 text-sm font-normal text-zinc-700 placeholder:text-zinc-400 outline-none transition-all duration-200 focus:border-emerald-300 focus:bg-white"
              />
            </div>
          </form>
        </div>

        {mobileMenuOpen && (
          <div className="animate-fade-in space-y-3 border-t border-zinc-100 py-4 xl:hidden">
            <Link
              to="/addresses"
              onClick={closeMenus}
              className="flex items-center gap-3 rounded-2xl bg-zinc-50/80 px-3 py-2.5 transition-colors hover:bg-zinc-100/70 md:hidden"
            >
              <span className="flex size-8.5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100/70">
                <MapPinIcon className="size-4 stroke-[1.75]" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] font-normal text-zinc-400">
                  Delivery to
                </span>
                <span className="text-xs font-medium text-zinc-700">
                  {deliveryLocation}
                </span>
              </div>
            </Link>

            <nav className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={closeMenus}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-normal text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-800"
              >
                Home
                <ArrowUpRightIcon className="size-4 stroke-[1.75] text-zinc-400" />
              </Link>

              <Link
                to="/products"
                onClick={closeMenus}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-normal text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-800"
              >
                Products
                <ArrowUpRightIcon className="size-4 stroke-[1.75] text-zinc-400" />
              </Link>

              <Link
                to="/deals"
                onClick={closeMenus}
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-orange-500 transition-colors hover:bg-orange-50/70"
              >
                <span className="flex items-center gap-2">
                  <TagIcon className="size-4 stroke-[1.75]" />
                  Deals
                </span>
                <ArrowUpRightIcon className="size-4 stroke-[1.75]" />
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
