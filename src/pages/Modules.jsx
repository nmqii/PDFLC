import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function Modules() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function getModules() {
      const { data, error } = await supabase
        .from("modules")
        .select("*")
        .eq("is_published", true)
        .order("order_number", { ascending: true });

      if (error) {
        console.error("Gagal mengambil modul:", error.message);
        setError("Gagal mengambil data modul.");
      } else {
        setModules(data);
      }

      setLoading(false);
    }

    getModules();
  }, []);

  if (loading) {
    return (
      <div className="px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-gray-600">Memuat modul...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            Modul Pembelajaran
          </h1>

          <p className="mt-2 text-gray-600">
            Pelajari dasar-dasar literasi keuangan untuk membantu mengelola
            keuangan dengan lebih baik.
          </p>
        </div>

        {modules.length === 0 ? (
          <p className="text-gray-600">Belum ada modul yang tersedia.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((module) => (
              <div
                key={module.id}
                className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100"
              >
                <p className="text-sm font-medium text-green-600">
                  {module.category}
                </p>

                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {module.title}
                </h2>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-600">
                  {module.description}
                </p>

                <Link
                  to={`/modules/${module.id}`}
                  className="mt-5 inline-block rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white hover:bg-green-700"
                >
                  Lihat Modul
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Modules;
