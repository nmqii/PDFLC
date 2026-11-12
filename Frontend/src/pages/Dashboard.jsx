import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { supabase } from "../lib/supabaseClient";

function Dashboard() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [completedModules, setCompletedModules] = useState([]);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(true);

  const [totalModules, setTotalModules] = useState(0);

  // Mengambil data profile
  useEffect(() => {
    async function getProfile() {
      if (!user?.id) {
        setLoadingProfile(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("nama, nama_umkm")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Gagal mengambil profile:", error.message);
      } else {
        setProfile(data);
      }

      setLoadingProfile(false);
    }

    getProfile();
  }, [user]);

  // Mengambil jumlah seluruh modul yang dipublikasikan
  useEffect(() => {
    async function getTotalModules() {
      const { count, error } = await supabase
        .from("modules")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("is_published", true);

      if (error) {
        console.error("Gagal menghitung jumlah modul:", error.message);
      } else {
        setTotalModules(count || 0);
      }
    }

    getTotalModules();
  }, []);

  // Mengambil modul yang sudah diselesaikan user
  useEffect(() => {
    async function getCompletedModules() {
      if (!user?.id) {
        setLoadingProgress(false);
        return;
      }

      const { data, error } = await supabase
        .from("module_progress")
        .select(
          `
    id,
    completed_at,
    module_id,
    modules!inner (
      id,
      title,
      category,
      duration,
      order_number,
      is_published
    )
  `,
        )
        .eq("user_id", user.id)
        .eq("modules.is_published", true)
        .order("completed_at", { ascending: false });

      if (error) {
        console.error("Gagal mengambil progres belajar:", error.message);
      } else {
        setCompletedModules(data || []);
      }

      setLoadingProgress(false);
    }

    getCompletedModules();
  }, [user]);

  const namaUser = profile?.nama || "Pengguna";

  const namaUmkm = profile?.nama_umkm || "Nama UMKM belum diisi";

  const completedCount = completedModules.length;

  const progressPercentage =
    totalModules > 0
      ? ((completedCount / totalModules) * 100).toFixed(1)
      : "0.0";

  const formattedProgress = progressPercentage.replace(".", ",");

  return (
    <div className="bg-gray-50">
      {/* Header Dashboard */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-500">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-yellow-300/20 blur-3xl" />

        <div className="absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="absolute right-10 top-1/2 hidden h-40 w-40 -translate-y-1/2 rotate-12 rounded-3xl border border-white/10 bg-white/5 lg:block" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-blue-100 backdrop-blur-sm">
              Dashboard PDFLC
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Selamat Datang, {loadingProfile ? "..." : namaUser} 👋
            </h1>

            <p className="mt-3 text-sm font-medium text-blue-100 sm:text-base">
              {loadingProfile ? "..." : namaUmkm}
            </p>
          </div>
        </div>
      </section>

      {/* Isi Dashboard */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Progress Pembelajaran */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">
                  Progres Pembelajaran
                </p>

                <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                  Perjalanan Belajarmu
                </h2>

                <p className="mt-3 max-w-xl leading-relaxed text-gray-600">
                  Selesaikan modul pembelajaran untuk meningkatkan progres
                  literasi keuanganmu.
                </p>
              </div>

              <div className="shrink-0 text-left md:text-right">
                <p className="text-4xl font-bold text-primary">
                  {formattedProgress}%
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {completedCount} dari {totalModules} modul selesai
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-6">
              <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{
                    width: `${progressPercentage}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Modul Selesai */}
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-primary">
                  Riwayat Pembelajaran
                </p>

                <h2 className="mt-2 text-2xl font-bold text-gray-900">
                  Modul yang Sudah Selesai
                </h2>
              </div>

              <Link
                to="/modules"
                className="text-sm font-semibold text-primary hover:underline"
              >
                Lihat semua modul →
              </Link>
            </div>

            {loadingProgress ? (
              <div className="mt-6">
                <p className="text-gray-500">Memuat progres belajar...</p>
              </div>
            ) : completedModules.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-2xl">
                  📚
                </div>

                <h3 className="mt-4 font-semibold text-gray-900">
                  Belum ada modul yang selesai
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  Mulai belajar dari modul yang tersedia dan tandai modul
                  sebagai selesai setelah kamu mempelajarinya.
                </p>

                <Link
                  to="/modules"
                  className="mt-5 inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
                >
                  Mulai Belajar
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {completedModules.map((item) => {
                  const module = item.modules;

                  if (!module) {
                    return null;
                  }

                  return (
                    <Link
                      key={item.id}
                      to={`/modules/${module.id}`}
                      className="group flex flex-col gap-4 rounded-xl border border-gray-200 p-5 transition hover:border-primary/30 hover:bg-primary-light/30 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg text-green-600">
                          ✓
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900 transition group-hover:text-primary">
                            {module.title}
                          </p>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                            <span>{module.category}</span>

                            {module.duration && (
                              <>
                                <span>•</span>
                                <span>{module.duration}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="text-sm font-semibold text-primary">
                        Lihat Modul →
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Aksi Cepat */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <Link
              to="/modules"
              className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                📚
              </div>

              <h3 className="mt-5 text-lg font-bold text-gray-900">
                Lanjut Belajar
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Jelajahi modul literasi keuangan yang tersedia untuk UMKM.
              </p>

              <p className="mt-4 text-sm font-semibold text-primary">
                Lihat Modul →
              </p>
            </Link>

            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new Event("pdflc:open-live-support"));
              }}
              className="group w-full rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-100 text-xl">
                💬
              </div>

              <h3 className="mt-5 text-lg font-bold text-gray-900">
                Hubungi Customer Service
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Hubungi tim Customer Service jika membutuhkan bantuan seputar
                platform dan pembelajaran literasi keuangan.
              </p>

              <p className="mt-4 text-sm font-semibold text-primary">
                Mulai Chat →
              </p>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
