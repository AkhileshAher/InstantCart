import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import type { User } from "../types";
import api, { SESSION_EXPIRED_EVENT, type AuthScope } from "../config/api";

export interface DeliveryPartner {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  role: string;
  isActive: boolean;
}

interface AuthContextType {
  user: User | null;
  deliveryPartner: DeliveryPartner | null;
  /** True until the session for the CURRENT area (customer or delivery) is known. */
  loading: boolean;

  login: (email: string, password: string) => Promise<void>;
  deliveryLogin: (email: string, password: string) => Promise<void>;

  logout: (redirectTo?: string) => Promise<void>;
  deliveryLogout: () => Promise<void>;

  refreshUser: () => Promise<void>;
  refreshDeliveryPartner: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const scopeForPath = (pathname: string): AuthScope =>
  pathname === "/delivery" || pathname.startsWith("/delivery/")
    ? "delivery"
    : "customer";

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const scope = scopeForPath(pathname);

  const [user, setUser] = useState<User | null>(null);
  const [deliveryPartner, setDeliveryPartner] =
    useState<DeliveryPartner | null>(null);

  // Tracks which sessions have been checked, so each area only
  // hits its own /me endpoint (no guaranteed-401 on the other one).
  const [checked, setChecked] = useState<Record<AuthScope, boolean>>({
    customer: false,
    delivery: false,
  });
  const requested = useRef<Record<AuthScope, boolean>>({
    customer: false,
    delivery: false,
  });

  const markChecked = (s: AuthScope) =>
    setChecked((prev) => ({ ...prev, [s]: true }));

  // ---------------- Customer ----------------

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post("/api/auth/login", { email, password });
    const { data: profile } = await api.get("/api/auth/me");

    if (!profile) throw new Error("Unable to fetch customer profile");

    setUser(profile);
    markChecked("customer");
    toast.success(response.data?.message || "Login successful");
    navigate("/");
  };

  const logout = async (redirectTo = "/login") => {
    try {
      await api.post("/api/auth/logout");
    } catch (error) {
      console.error("Customer logout failed:", error);
    } finally {
      setUser(null);
      toast.success("Logged out successfully");
      navigate(redirectTo);
    }
  };

  // ---------------- Delivery partner ----------------

  const refreshDeliveryPartner = useCallback(async () => {
    try {
      const { data } = await api.get("/api/delivery/auth/me");
      setDeliveryPartner(data);
    } catch {
      setDeliveryPartner(null);
    }
  }, []);

  const deliveryLogin = async (email: string, password: string) => {
    const response = await api.post("/api/delivery/auth/login", {
      email,
      password,
    });
    const { data: profile } = await api.get("/api/delivery/auth/me");

    if (!profile) throw new Error("Unable to fetch delivery partner profile");

    setDeliveryPartner(profile);
    markChecked("delivery");
    toast.success(response.data?.message || "Login successful");
    navigate("/delivery");
  };

  const deliveryLogout = async () => {
    try {
      await api.post("/api/delivery/auth/logout");
    } catch (error) {
      console.error("Delivery partner logout failed:", error);
    } finally {
      setDeliveryPartner(null);
      toast.success("Logged out successfully");
      navigate("/delivery/login");
    }
  };

  // ---------------- Restore session for the current area (once per area) ----------------

  useEffect(() => {
    if (requested.current[scope]) return;
    requested.current[scope] = true;

    const restore =
      scope === "delivery" ? refreshDeliveryPartner() : refreshUser();

    void restore.finally(() => markChecked(scope));
  }, [scope, refreshUser, refreshDeliveryPartner]);

  // ---------------- Session expiry events from the axios layer ----------------

  useEffect(() => {
    const onCustomerExpired = () => setUser(null);
    const onDeliveryExpired = () => setDeliveryPartner(null);

    window.addEventListener(SESSION_EXPIRED_EVENT.customer, onCustomerExpired);
    window.addEventListener(SESSION_EXPIRED_EVENT.delivery, onDeliveryExpired);

    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT.customer, onCustomerExpired);
      window.removeEventListener(SESSION_EXPIRED_EVENT.delivery, onDeliveryExpired);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        deliveryPartner,
        loading: !checked[scope],
        login,
        deliveryLogin,
        logout,
        deliveryLogout,
        refreshUser,
        refreshDeliveryPartner,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}