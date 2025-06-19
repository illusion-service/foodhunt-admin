"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { Session, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: { [key: string]: any }) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event: string, session: Session | null) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);

        if (event === "SIGNED_IN") router.refresh();
        if (event === "SIGNED_OUT") router.push("/login");
      }
    );

    return () => authListener.subscription.unsubscribe();
  }, [supabase, router]);

  const login = async (email: string, password: string) => {
    // Step 1: Sign in
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (authError) throw authError;

    const userId = authData.user?.id;

    if (!userId) {
      await supabase.auth.signOut();
      throw new Error("Failed to retrieve user ID.");
    }

    // Step 2: Check if user is admin
    const { data: userRecord, error: userError } = await supabase
      .from("users")
      .select("is_admin")
      .eq("id", userId)
      .single();

    if (userError) {
      await supabase.auth.signOut();
      throw userError;
    }

    if (!userRecord?.is_admin) {
      await supabase.auth.signOut();
      throw new Error("Access denied. Admins only.");
    }
  };
  

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    toast.info("Logged out successfully!");
    router.push("/login");
  };

  const updateUser = async (updateData: { [key: string]: any }) => {
    const { error, data } = await supabase.auth.updateUser(updateData);
    if (error) throw error;
    setUser(data.user);
  };

  console.log("isLoggedin", !!session, session);

  const value = {
    user,
    session,
    isLoggedIn: !!session,
    isLoading,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
