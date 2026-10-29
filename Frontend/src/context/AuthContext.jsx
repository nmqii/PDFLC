import { createContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [roleUserId, setRoleUserId] = useState(null);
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

      setSession(data?.session ?? null);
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
    const userId = session?.user?.id;

    if (!userId) {
      setRole(null);
      setRoleUserId(null);
      setLoadingRole(false);

      return () => {
        isMounted = false;
      };
    }

    setRole(null);
    setRoleUserId(null);
    setLoadingRole(true);

    async function getUserRole() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .maybeSingle();

        if (error) throw error;

        if (isMounted) {
          setRole(data?.role ?? null);
          setRoleUserId(userId);
        }
      } catch (error) {
        console.error("Gagal mengambil role:", error.message);

        if (isMounted) {
          setRole(null);
          setRoleUserId(userId);
        }
      } finally {
        if (isMounted) {
          setLoadingRole(false);
        }
      }
    }

    getUserRole();

    return () => {
      isMounted = false;
    };
  }, [session?.user?.id]);

  const currentUserId = session?.user?.id ?? null;
  const currentRole = roleUserId === currentUserId ? role : null;
  const currentLoadingRole =
    Boolean(currentUserId) && (loadingRole || roleUserId !== currentUserId);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        role: currentRole,
        loading,
        loadingRole: currentLoadingRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
