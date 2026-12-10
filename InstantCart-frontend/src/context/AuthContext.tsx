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
  loading: boolean;

  register: (
    name: string,
    email: string,
    password: string,
    phone: string,
  ) => Promise<void>;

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

  const [checked, setChecked] = useState<Record<AuthScope, boolean>>({
    customer: false,
    delivery: false,
  });

  const requested = useRef<Record<AuthScope, boolean>>({
    customer: false,
    delivery: false,
  });

  const markChecked = useCallback((currentScope: AuthScope) => {
    setChecked((previous) => ({
      ...previous,
      [currentScope]: true,
    }));
  }, []);

  // ---------------- Customer Registration ----------------
  const register = async (
    name: string,
    email: string,
    password: string,
    phone: string,
  ) => {
    const response = await api.post("/api/auth/register", {
      username: name,
      email,
      password,
      phone,
    });

    toast.success(response.data?.message || "Account created successfully!");
  };
  // ---------------- Customer Authentication ----------------

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data);
    } catch {
      setUser(null);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });

    const { data: profile } = await api.get("/api/auth/me");

    if (!profile) {
      throw new Error("Unable to fetch customer profile");
    }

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

  // ---------------- Delivery Partner Authentication ----------------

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

    if (!profile) {
      throw new Error("Unable to fetch delivery partner profile");
    }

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

  // ---------------- Restore Session ----------------

  useEffect(() => {
    if (requested.current[scope]) return;

    requested.current[scope] = true;

    const restore =
      scope === "delivery" ? refreshDeliveryPartner() : refreshUser();

    void restore.finally(() => markChecked(scope));
  }, [scope, refreshUser, refreshDeliveryPartner, markChecked]);

  // ---------------- Session Expiry Events ----------------

  useEffect(() => {
    const onCustomerExpired = () => setUser(null);
    const onDeliveryExpired = () => setDeliveryPartner(null);

    window.addEventListener(SESSION_EXPIRED_EVENT.customer, onCustomerExpired);

    window.addEventListener(SESSION_EXPIRED_EVENT.delivery, onDeliveryExpired);

    return () => {
      window.removeEventListener(
        SESSION_EXPIRED_EVENT.customer,
        onCustomerExpired,
      );

      window.removeEventListener(
        SESSION_EXPIRED_EVENT.delivery,
        onDeliveryExpired,
      );
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        deliveryPartner,
        loading: !checked[scope],

        register,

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

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
