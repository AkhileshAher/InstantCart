import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  LogOutIcon,
  MapPinIcon,
  MenuIcon,
  PackageIcon,
  SearchIcon,
  ShieldIcon,
  ShoppingCartIcon,
  UserIcon,
  XIcon,
  TagIcon,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/Logo.png";

function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, setIsCartOpen } = useCart();

  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigate = useNavigate();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const query = searchQuery.trim();

    if (!query) return;

    navigate(`/search?q=${encodeURIComponent(query)}`);

    setSearchQuery("");
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const closeMenus = () => {
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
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

  return (
    <nav className="bg-white sticky top-0 z-50 border-b border-app-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link
            to="/"
            onClick={closeMenus}
            className="flex items-center gap-2 shrink-0"
          >
            <img
              src={logo}
              alt="InstantCart"
              className="h-10 w-10 object-contain"
            />

            <span className="text-green-950 text-xl sm:text-[22px] font-bold tracking-tight">
              InstantCart
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <Link to="/" className="hover:text-green-950 transition-colors">
              Home
            </Link>

            <Link
              to="/products"
              className="hover:text-green-950 transition-colors"
            >
              Products
            </Link>

            <Link
              to="/deals"
              className="text-orange-500 hover:text-orange-600 transition-colors"
            >
              Deals
            </Link>
          </div>

          {/* Desktop Search */}
          <form
            onSubmit={handleSearch}
            className="hidden sm:flex flex-1 max-w-sm"
          >
            <div className="relative w-full">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />

              <input
                type="search"
                placeholder="Search groceries..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="
                  w-full
                  pl-10 pr-4 py-2.5
                  text-sm
                  bg-orange-50
                  rounded-full
                  border border-orange-100
                  outline-none
                  focus:border-orange-300
                  focus:ring-2 focus:ring-orange-100
                  transition-all
                "
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Cart */}
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(true);
                closeMenus();
              }}
              aria-label={`Shopping cart, ${cartCount} items`}
              className="relative p-2.5 rounded-xl hover:bg-orange-50 transition-colors"
            >
              <ShoppingCartIcon className="size-5 text-green-950" />

              {cartCount > 0 && (
                <span
                  className="
                  absolute -top-0.5 -right-0.5
                  min-w-4 h-4 px-1
                  bg-orange-500
                  text-white
                  text-[10px]
                  font-bold
                  rounded-full
                  flex items-center justify-center
                "
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* Account */}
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
                  className="
                    flex items-center gap-2
                    p-1.5 pl-2
                    rounded-full
                    hover:bg-orange-50
                    transition-colors
                  "
                >
                  {/* User Avatar */}
                  <div
                    className="
                    size-9
                    rounded-full
                    bg-green-950
                    text-white
                    flex items-center justify-center
                    overflow-hidden
                  "
                  >
                    {user.name ? (
                      <span className="text-sm font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                    ) : (
                      <UserIcon className="size-5" />
                    )}
                  </div>

                  <span className="hidden xl:block text-sm font-medium text-green-950 max-w-24 truncate">
                    {user.name || "Account"}
                  </span>

                  <ChevronDownIcon
                    className={`size-4 text-zinc-500 transition-transform ${
                      userMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              ) : (
                <Link
                  to="/login"
                  className="
                    hidden md:flex
                    items-center gap-2
                    px-5 py-2.5
                    text-sm font-semibold
                    text-white
                    bg-green-950
                    rounded-full
                    hover:bg-green-900
                    transition-colors
                  "
                >
                  <UserIcon className="size-4" />
                  Sign In
                </Link>
              )}

              {/* Account Dropdown */}
              {user && userMenuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Close account menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={closeMenus}
                  />

                  <div
                    className="
                    absolute right-0 top-full mt-3
                    w-64
                    bg-white
                    rounded-2xl
                    shadow-xl
                    border border-app-border
                    py-2
                    z-50
                    animate-fade-in
                  "
                  >
                    {/* User Information */}
                    <div className="px-4 py-3 border-b border-app-border">
                      <div className="flex items-center gap-3">
                        <div
                          className="
                          size-10 rounded-full
                          bg-green-950 text-white
                          flex items-center justify-center
                        "
                        >
                          {user.name ? (
                            <span className="font-semibold">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          ) : (
                            <UserIcon className="size-5" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-green-950 truncate">
                            {user.name || "User"}
                          </p>

                          <p className="text-xs text-zinc-500 truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>

                      <span
                        className="
                        inline-block mt-2
                        px-2.5 py-1
                        text-[10px] font-semibold
                        uppercase tracking-wide
                        rounded-full
                        bg-green-50 text-green-800
                      "
                      >
                        {user.role}
                      </span>
                    </div>

                    {/* Menu Links */}
                    <div className="py-1">
                      <Link
                        to="/orders"
                        onClick={closeMenus}
                        className="dropdown-link"
                      >
                        <PackageIcon size={17} />
                        My Orders
                      </Link>

                      <Link
                        to="/addresses"
                        onClick={closeMenus}
                        className="dropdown-link"
                      >
                        <MapPinIcon size={17} />
                        My Addresses
                      </Link>

                      {/* Vendor / Admin Dashboard */}
                      {(isVendor || isAdmin) && (
                        <Link
                          to="/admin/products"
                          onClick={closeMenus}
                          className="dropdown-link"
                        >
                          <ShieldIcon size={17} className="text-orange-600" />

                          <span className="text-orange-600 font-medium">
                            {isAdmin ? "Admin Panel" : "Vendor Dashboard"}
                          </span>
                        </Link>
                      )}
                    </div>

                    {/* Logout */}
                    <div className="border-t border-app-border pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="
                          flex items-center gap-3
                          px-4 py-2.5
                          text-sm text-red-500
                          hover:bg-red-50
                          w-full
                          transition-colors
                        "
                      >
                        <LogOutIcon size={17} />
                        Logout
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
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
              className="
                lg:hidden
                p-2
                rounded-xl
                hover:bg-orange-50
                transition-colors
              "
            >
              {mobileMenuOpen ? (
                <XIcon className="size-5 text-green-950" />
              ) : (
                <MenuIcon className="size-5 text-green-950" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div
            className="
            lg:hidden
            border-t border-app-border
            py-4
            space-y-4
            animate-fade-in
          "
          >
            {/* Mobile Search */}
            <form onSubmit={handleSearch}>
              <div className="relative">
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />

                <input
                  type="search"
                  placeholder="Search groceries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="
                    w-full
                    pl-10 pr-4 py-3
                    text-sm
                    bg-orange-50
                    rounded-xl
                    border border-orange-100
                    outline-none
                    focus:border-orange-300
                  "
                />
              </div>
            </form>

            {/* Mobile Links */}
            <div className="flex flex-col gap-1">
              <Link
                to="/"
                onClick={closeMenus}
                className="flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium text-zinc-700 hover:bg-orange-50"
              >
                Home
                <ArrowUpRightIcon size={16} />
              </Link>

              <Link
                to="/products"
                onClick={closeMenus}
                className="flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium text-zinc-700 hover:bg-orange-50"
              >
                Products
                <ArrowUpRightIcon size={16} />
              </Link>

              <Link
                to="/deals"
                onClick={closeMenus}
                className="flex items-center justify-between px-3 py-3 rounded-xl text-sm font-medium text-orange-500 hover:bg-orange-50"
              >
                <span className="flex items-center gap-2">
                  <TagIcon size={16} />
                  Deals
                </span>
                <ArrowUpRightIcon size={16} />
              </Link>

              {!user && (
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="flex items-center gap-2 px-3 py-3 rounded-xl text-sm font-semibold text-green-950 hover:bg-orange-50"
                >
                  <UserIcon size={17} />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
