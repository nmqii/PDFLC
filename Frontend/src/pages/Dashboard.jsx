import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { supabase } from "../lib/supabaseClient";

function Icon({ name, size = 24, className = "" }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  const icons = {
    building: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 20V8h6v12M7 8h.01M7 12h.01M7 16h.01M17 8h.01M17 12h.01M17 16h.01" />
      </>
    ),
    book: (
      <>
        <path d="M12 7v14" />
        <path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-3a4 4 0 0 0-4 2 4 4 0 0 0-4-2H5a2 2 0 0 1-2-2Z" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="m7 14 4-4 4 3 6-7" />
        <path d="M17 6h4v4" />
      </>
    ),
    message: (
      <>
        <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
        <path d="M8 12h8M8 9h5" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
      </>
    ),
    graduation: (
      <>
        <path d="m2 10 10-5 10 5-10 5-10-5Z" />
        <path d="M6 12v5c3.5 3 8.5 3 12 0v-5" />
        <path d="M22 10v6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" />
        <path d="m19 14 1 2.5 2 1-2 1-1 2.5-1-2.5-2-1 2-1 1-2.5Z" />
      </>
    ),
  };

  return <svg {...common}>{icons[name] || icons.book}</svg>;
}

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
  const remainingModules = Math.max(totalModules - completedCount, 0);

  const progressPercentage =
    totalModules > 0
      ? Math.min((completedCount / totalModules) * 100, 100).toFixed(1)
      : "0.0";

  const formattedProgress = progressPercentage.replace(".", ",");

  return (
    <div className="min-h-screen bg-[#E7EDF6]">
      {/* Header Dashboard */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#123B78] via-blue-700 to-indigo-600">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-yellow-300/15 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />
        <div className="absolute right-10 top-10 hidden h-44 w-44 rotate-12 rounded-[2rem] border border-white/10 bg-white/5 lg:block" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-50 backdrop-blur-sm sm:text-sm">
              <Icon name="sparkles" size={16} />
              RUANG BELAJAR PDFLC
            </div>

            <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
              Selamat Datang,
              <span className="block text-yellow-300">
                {loadingProfile ? "..." : namaUser}
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
              Terus kembangkan pengetahuan dan kemampuan mengelola keuangan UMKM
              melalui pembelajaran yang praktis dan mudah dipahami.
            </p>

            <div className="mt-7 inline-flex max-w-full items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-yellow-400 text-blue-900">
                <Icon name="building" size={21} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-blue-100">UMKM Anda</p>
                <p className="truncate text-sm font-semibold text-white">
                  {loadingProfile ? "Memuat informasi..." : namaUmkm}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Isi Dashboard */}
      <section className="relative pb-12 sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Progress Pembelajaran */}
          <div className="relative -mt-8 overflow-hidden rounded-2xl border border-[#D5DFED] bg-white p-5 shadow-xl shadow-slate-400/15 sm:-mt-10 sm:p-8">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-blue-50/80" />

            <div className="relative">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-xl">
                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                    <Icon name="chart" size={19} />
                    PROGRES PEMBELAJARAN
                  </div>

                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    Perjalanan Belajarmu
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-gray-500 sm:text-base">
                    Selesaikan modul pembelajaran untuk meningkatkan pengetahuan
                    dan literasi keuanganmu.
                  </p>
                </div>

                <div className="flex items-center gap-4 rounded-xl bg-blue-50 px-5 py-4 lg:min-w-[190px] lg:flex-col lg:items-end lg:bg-transparent lg:px-0 lg:py-0">
                  <div>
                    <p className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
                      {formattedProgress}%
                    </p>
                    <p className="mt-1 text-xs font-medium text-gray-500">
                      Progres keseluruhan
                    </p>
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-sm lg:hidden">
                    <Icon name="graduation" size={25} />
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-gray-500">
                  <span>Progres belajar</span>
                  <span>{formattedProgress}%</span>
                </div>

                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-all duration-700"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Statistik */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                <div className="rounded-xl border border-[#D5DFED] bg-[#EAF1FC] p-4">
                  <div className="flex items-center gap-2 text-green-600">
                    <Icon name="check" size={19} />
                    <span className="text-xs font-medium sm:text-sm">
                      Modul selesai
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {completedCount}
                    <span className="ml-1 text-sm font-medium text-gray-400">
                      modul
                    </span>
                  </p>
                </div>

                <div className="rounded-xl border border-[#D5DFED] bg-[#EAF1FC] p-4">
                  <div className="flex items-center gap-2 text-blue-600">
                    <Icon name="book" size={19} />
                    <span className="text-xs font-medium sm:text-sm">
                      Belum selesai
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-gray-900">
                    {remainingModules}
                    <span className="ml-1 text-sm font-medium text-gray-400">
                      modul
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Riwayat Pembelajaran */}
          <div className="mt-7 rounded-2xl border border-[#D5DFED] bg-white p-5 shadow-lg shadow-slate-400/10 sm:mt-8 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Icon name="graduation" size={19} />
                  RIWAYAT PEMBELAJARAN
                </div>

                <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
                  Modul yang Sudah Selesai
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Daftar modul yang telah berhasil kamu pelajari.
                </p>
              </div>

              <Link
                to="/modules"
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition hover:text-blue-800"
              >
                Lihat semua modul
                <Icon name="arrow" size={17} />
              </Link>
            </div>

            {loadingProgress ? (
              <div className="mt-6 space-y-3">
                {[1, 2].map((item) => (
                  <div
                    key={item}
                    className="h-20 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : completedModules.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-blue-300 bg-[#EDF3FC] px-5 py-10 text-center sm:px-8">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-primary">
                  <Icon name="book" size={30} />
                </div>

                <h3 className="mt-5 text-base font-bold text-gray-900">
                  Belum ada modul yang selesai
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                  Mulai perjalanan belajarmu dengan menjelajahi modul literasi
                  keuangan yang tersedia.
                </p>

                <Link
                  to="/modules"
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-dark hover:shadow-md"
                >
                  Mulai Belajar
                  <Icon name="arrow" size={17} />
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {completedModules.map((item) => {
                  const module = item.modules;

                  if (!module) {
                    return null;
                  }

                  return (
                    <Link
                      key={item.id}
                      to={`/modules/${module.id}`}
                      className="group flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-4 transition hover:border-blue-200 hover:bg-blue-50/40 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                    >
                      <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600 transition group-hover:bg-green-100">
                          <Icon name="check" size={22} />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold leading-6 text-gray-900 transition group-hover:text-primary">
                            {module.title}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                            <span className="rounded-md bg-blue-50 px-2 py-1 font-medium text-blue-700">
                              {module.category}
                            </span>

                            {module.duration && (
                              <span className="inline-flex items-center gap-1">
                                <Icon name="clock" size={14} />
                                {module.duration}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-primary transition group-hover:gap-3">
                        Lihat Modul
                        <Icon name="arrow" size={17} />
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Aksi Cepat */}
          <div className="mt-7 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5">
            <Link
              to="/modules"
              className="group relative overflow-hidden rounded-2xl border border-[#D5DFED] bg-white p-6 shadow-md shadow-slate-400/10 transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 sm:p-7"
            >
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-50 transition group-hover:scale-125" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <Icon name="book" size={24} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Lanjut Belajar
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Jelajahi modul literasi keuangan yang tersedia dan tingkatkan
                  kemampuan mengelola keuangan UMKM.
                </p>

                <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition group-hover:gap-3">
                  Jelajahi Modul
                  <Icon name="arrow" size={17} />
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new Event("pdflc:open-live-support"));
              }}
              className="group relative w-full overflow-hidden rounded-2xl border border-gray-100 bg-white p-6 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:border-yellow-200 hover:shadow-lg hover:shadow-blue-900/5 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-2 sm:p-7"
            >
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-yellow-50 transition group-hover:scale-125" />

              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-yellow-700 transition group-hover:bg-yellow-400 group-hover:text-blue-950">
                  <Icon name="message" size={24} />
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  Hubungi Customer Service
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Butuh bantuan? Tim Customer Service siap membantu pertanyaan
                  seputar platform dan pembelajaran.
                </p>

                <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary transition group-hover:gap-3">
                  Mulai Chat
                  <Icon name="arrow" size={17} />
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
