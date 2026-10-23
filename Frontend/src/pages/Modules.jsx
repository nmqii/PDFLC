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
        .select(
          "id, title, description, category, duration, thumbnail_url, order_number",
        )
        .eq("is_published", true)
        .order("order_number", { ascending: true });

      if (error) {
        console.error("Gagal mengambil modul:", error.message);
        setError("Modul gagal dimuat.");
      } else {
        setModules(data || []);
      }

      setLoading(false);
    }

    getModules();
  }, []);

  if (loading) {
    return (
      <section className="min-h-[calc(100vh-72px)] bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-gray-600">Memuat modul...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-[calc(100vh-72px)] bg-background py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-red-600">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-72px)] bg-background py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header halaman */}
        <div className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-primary">
            Pembelajaran
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
            Modul Literasi Keuangan
          </h1>

          <p className="mt-4 text-base leading-7 text-muted">
            Pelajari berbagai materi keuangan secara bertahap untuk membantu
            kamu mengelola keuangan pribadi dan usaha dengan lebih baik.
          </p>
        </div>

        {/* Daftar modul */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Link
              key={module.id}
              to={`/modules/${module.id}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
            >
              {/* Thumbnail */}
              <div className="flex h-44 items-center justify-center bg-primary-light">
                {module.thumbnail_url ? (
                  <img
                    src={module.thumbnail_url}
                    alt={module.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-110">
                    {module.order_number}
                  </div>
                )}
              </div>

              {/* Isi kartu */}
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                    {module.category}
                  </span>

                  {module.duration && (
                    <span className="text-xs font-medium text-muted">
                      {module.duration}
                    </span>
                  )}
                </div>

                <h2 className="text-lg font-bold leading-7 text-text transition-colors group-hover:text-primary">
                  {module.title}
                </h2>

                <p className="mt-3 flex-1 text-sm leading-6 text-muted">
                  {module.description}
                </p>

                <div className="mt-6 flex items-center text-sm font-semibold text-primary">
                  Lihat Modul
                  <span className="ml-2 transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Modules;
