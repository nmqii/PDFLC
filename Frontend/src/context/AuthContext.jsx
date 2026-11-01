import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { AuthContext } from "./AuthContextValue";

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [roleResult, setRoleResult] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const userId = session?.user?.id ?? null;
  const accessToken = session?.access_token ?? null;

  const roleSessionKey =
    userId && accessToken ? `${userId}:${accessToken}` : null;

  useEffect(() => {
    let isMounted = true;

    if (!userId || !roleSessionKey) {
      return () => {
        isMounted = false;
      };
    }

    async function getUserRole() {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", userId)
          .maybeSingle();

        if (error) throw error;

        if (isMounted) {
          setRoleResult({
            sessionKey: roleSessionKey,
            role: data?.role ?? null,
          });
        }
      } catch (error) {
        console.error("Gagal mengambil role:", error.message);

        if (isMounted) {
          setRoleResult({
            sessionKey: roleSessionKey,
            role: null,
          });
        }
      }
    }

    getUserRole();

    return () => {
      isMounted = false;
    };
  }, [userId, roleSessionKey]);

  const roleIsCurrent = roleResult?.sessionKey === roleSessionKey;

  const currentRole = roleIsCurrent ? roleResult.role : null;

  const currentLoadingRole = Boolean(userId) && !roleIsCurrent;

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
