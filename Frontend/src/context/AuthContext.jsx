import { createContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingRole, setLoadingRole] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function getSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Gagal mengambil session:", error.message);
      }

      if (!isMounted) return;

      setSession(data.session);
      setLoading(false);
    }

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isMounted) {
        setSession(session);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function getUserRole() {
      if (!session?.user?.id) {
        setRole(null);
        setLoadingRole(false);
        return;
      }

      setLoadingRole(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil role:", error.message);
      }

      if (isMounted) {
        setRole(error ? null : (data?.role ?? null));
        setLoadingRole(false);
      }
    }

    getUserRole();

    return () => {
      isMounted = false;
    };
  }, [session?.user?.id]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        role,
        loading,
        loadingRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
