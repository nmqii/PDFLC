import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

function SupabaseTest() {
  const [status, setStatus] = useState("Mengecek koneksi...");

  useEffect(() => {
    async function testSupabase() {
      const { error } = await supabase.auth.getUser();

      if (error) {
        if (error.message === "Auth session missing!") {
          setStatus("Supabase terhubung! Belum ada user yang login.");
        } else {
          setStatus(`Terjadi error: ${error.message}`);
        }
        return;
      }

      setStatus("Supabase terhubung dan user ditemukan.");
    }

    testSupabase();
  }, []);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="rounded-2xl bg-white p-8 text-center shadow-md">
        <h1 className="text-2xl font-bold text-gray-900">Tes Supabase</h1>

        <p className="mt-4 text-gray-600">{status}</p>
      </div>
    </div>
  );
}

export default SupabaseTest;
