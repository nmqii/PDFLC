import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function getYouTubeThumbnail(url) {
  if (!url) return null;

  try {
    const videoUrl = new URL(url);
    let videoId = "";

    if (videoUrl.hostname.includes("youtu.be")) {
      videoId = videoUrl.pathname.slice(1);
    } else if (videoUrl.searchParams.get("v")) {
      videoId = videoUrl.searchParams.get("v");
    } else {
      const parts = videoUrl.pathname.split("/");
      videoId = parts[parts.length - 1];
    }

    if (!videoId) return null;

    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
}

function ModuleThumbnail({ module }) {
  const youtubeThumbnail = getYouTubeThumbnail(module.youtube_url);
  const [imageSrc, setImageSrc] = useState(
    module.thumbnail_url || youtubeThumbnail,
  );
  const [imageFailed, setImageFailed] = useState(false);

  function handleImageError() {
    if (imageSrc !== youtubeThumbnail && youtubeThumbnail) {
      setImageSrc(youtubeThumbnail);
    } else {
      setImageFailed(true);
    }
  }

  if (!imageSrc || imageFailed) {
    return (
      <div className="flex h-44 items-center justify-center bg-primary-light">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white shadow-md">
          {module.order_number}
        </div>
      </div>
    );
  }

  return (
    <div className="h-44 overflow-hidden bg-primary-light">
      <img
        src={imageSrc}
        alt={module.title}
        onError={handleImageError}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}

function Modules() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  useEffect(() => {
    async function getModules() {
      const { data, error } = await supabase
        .from("modules")
        .select(
          "id, title, description, category, duration, thumbnail_url, youtube_url, order_number",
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

  const categories = [
    "Semua",
    ...new Set(modules.map((module) => module.category).filter(Boolean)),
  ];

  const filteredModules = modules.filter((module) => {
    const keyword = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !keyword ||
      module.title?.toLowerCase().includes(keyword) ||
      module.description?.toLowerCase().includes(keyword) ||
      module.category?.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === "Semua" || module.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  function resetFilters() {
    setSearchTerm("");
    setSelectedCategory("Semua");
  }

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
        <div className="mb-10 max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary">
            Pusat Pembelajaran
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            Modul Literasi Keuangan
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-8 text-gray-600 sm:text-lg">
            Tingkatkan pemahaman dan kemampuan mengelola keuangan melalui
            berbagai materi pembelajaran yang praktis, terstruktur, dan mudah
            diterapkan untuk kebutuhan pribadi maupun usaha.
          </p>

          <div className="mt-5 h-1.5 w-20 rounded-full bg-accent"></div>
        </div>

        <div className="mb-10 rounded-2xl border border-[#D5DFED] bg-white p-5 shadow-md sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                >
                  <circle cx="11" cy="11" r="7" />
                  <path strokeLinecap="round" d="m16 16 4 4" />
                </svg>
              </span>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari judul atau materi modul..."
                aria-label="Cari modul"
                className="w-full rounded-xl border border-[#D5DFED] bg-[#F5F8FD] py-3.5 pl-12 pr-4 text-base text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
              />
            </div>

            <div className="sm:w-64">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter kategori modul"
                className="w-full cursor-pointer rounded-xl border border-[#D5DFED] bg-[#F5F8FD] px-4 py-3.5 text-base text-gray-700 outline-none transition-all focus:border-primary focus:bg-white focus:ring-4 focus:ring-primary/10"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "Semua" ? "Semua Kategori" : category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <p className="text-sm text-gray-600 sm:text-base">
              Menampilkan{" "}
              <span className="font-bold text-primary">
                {filteredModules.length}
              </span>{" "}
              dari{" "}
              <span className="font-semibold text-gray-800">
                {modules.length}
              </span>{" "}
              modul
            </p>

            {(searchTerm || selectedCategory !== "Semua") && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-primary transition hover:bg-blue-100"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {filteredModules.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((module) => (
              <Link
                key={module.id}
                to={`/modules/${module.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D5DFED] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl"
              >
                <div className="relative overflow-hidden">
                  <ModuleThumbnail module={module} />
                </div>

                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-primary">
                      {module.category}
                    </span>

                    {module.duration && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={1.8}
                        >
                          <circle cx="12" cy="12" r="9" />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 7v5l3 2"
                          />
                        </svg>
                        {module.duration}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold leading-7 text-gray-900 transition-colors duration-200 group-hover:text-primary sm:text-xl">
                    {module.title}
                  </h2>

                  <p className="mt-3 flex-1 text-sm leading-7 text-gray-600">
                    {module.description}
                  </p>

                  <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
                    <span className="text-sm font-bold text-primary">
                      Lihat Modul
                    </span>

                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 12h14m-6-6 6 6-6 6"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-primary">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-7 w-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.8}
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m16 16 4 4" />
              </svg>
            </div>

            <h2 className="mt-4 text-lg font-bold text-gray-900">
              Modul tidak ditemukan
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Coba gunakan kata kunci lain atau pilih kategori yang berbeda.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              Tampilkan Semua Modul
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default Modules;
