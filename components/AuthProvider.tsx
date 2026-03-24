"use client";

import type React from "react";

import { createContext, useContext, useEffect, useState } from "react";

import { useRouter, usePathname } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import User from "@/models/User";

type AuthContextType = {
  user: User | null;
  refUsers: User[] | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string, referrer: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [refUsers, setRefUsers] = useState<User[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    // Redirect logic
    const isRootRoute = pathname === "/";
    const isAuthRoute = pathname?.includes("/auth/");
    const isDashboardRoute = pathname?.includes("/dashboard");
    const isAdminRoute = pathname?.includes("/admin");

    const verifyAuthToken = async (_token: string) => {
      const res = await fetch("/api/auth/verify-jwt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${_token}`,
        },
      });
      const data = await res.json();
      if (res.status === 200) {
        setUser(data.user);
        setRefUsers(data.refUsers);
        if (isAuthRoute || isRootRoute) {
          router.push("/dashboard");
        } else if (isAdminRoute) {
          if (data.user.role !== "admin") {
            router.push("/dashboard");
          }
        }
      } else {
        toast({
          variant: "destructive",
          title: "Authentication failed",
          description: data.error,
        });
        setUser(null);
        setRefUsers(null);
        localStorage.clear();
        router.push("/auth/signin");
      }
    };

    const token = localStorage.getItem("token");
    if (token) {
      verifyAuthToken(token);
    } else if (isDashboardRoute) {
      router.push("/auth/signin");
    }

    setIsLoading(false);
  }, [pathname]);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("token", data.token);
        setUser(data.user);
        setRefUsers(data.refUsers);
        toast({
          title: "Signed in successfully",
          description: `Welcome back, ${data.user.name}!`,
        });
        router.push("/dashboard");
      } else {
        toast({
          variant: "destructive",
          title: "Signin failed",
          description: data.error,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Authentication failed",
        description: "Invalid email or password",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (name: string, email: string, password: string, referrer: string) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password, referrer }),
      });
      const data = await res.json();

      if (res.status === 201) {
        setUser(data.user);
        setRefUsers(data.refUsers);
        localStorage.setItem("token", data.token);
        toast({
          title: "Account created",
          description: "Your account has been created successfully",
        });

        router.push("/dashboard");
      } else {
        toast({
          variant: "destructive",
          title: "Register failed",
          description: data.error,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: "Failed to create your account",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setUser(null);
    setRefUsers(null);
    localStorage.clear();
    router.push("/auth/signin");

    toast({
      title: "Signed out",
      description: "You have been signed out successfully",
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        refUsers,
        isLoading,
        setUser,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
