import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="bg-gray-50">
      {/* Header Dashboard */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-500">
        {/* Dekorasi kuning */}
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-yellow-300/20 blur-3xl" />

        {/* Dekorasi biru muda */}
        <div className="absolute -bottom-32 right-40 h-72 w-72 rounded-full bg-blue-300/20 blur-3xl" />

        {/* Shape transparan */}
        <div className="absolute right-10 top-1/2 hidden h-40 w-40 -translate-y-1/2 rotate-12 rounded-3xl border border-white/10 bg-white/5 lg:block" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium text-blue-100 backdrop-blur-sm">
              Dashboard PD FLC
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Selamat Datang 👋
            </h1>

            <p className="mt-4 max-w-xl break-words text-sm leading-relaxed text-blue-100 sm:text-base">
              {user?.email}
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Intro */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <p className="text-sm font-semibold text-primary">
              Mulai Pembelajaran
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Pelajari Literasi Keuangan dengan Lebih Mudah
            </h2>

            <p className="mt-4 max-w-3xl leading-relaxed text-gray-600">
              Pilih modul pembelajaran yang ingin kamu pelajari. Kamu juga dapat
              menggunakan AI Learning Assistant untuk mendapatkan penjelasan
              tambahan.
            </p>

            <Link
              to="/modules"
              className="mt-6 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-gray-900 transition hover:bg-accent-dark"
            >
              Lihat Modul
            </Link>
          </div>

          {/* Feature Cards */}
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {/* Modul */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                📚
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Modul Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Akses berbagai materi literasi keuangan yang tersedia di PD FLC.
              </p>

              <Link
                to="/modules"
                className="mt-5 inline-block font-semibold text-primary hover:text-primary-dark hover:underline"
              >
                Lihat modul →
              </Link>
            </div>

            {/* Video */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                🎥
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Video Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Pelajari materi melalui video yang tersedia pada setiap modul.
              </p>

              <Link
                to="/modules"
                className="mt-5 inline-block font-semibold text-primary hover:text-primary-dark hover:underline"
              >
                Mulai menonton →
              </Link>
            </div>

            {/* AI */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                🤖
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                AI Learning Assistant
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Dapatkan bantuan untuk memahami materi literasi keuangan melalui
                AI Learning Assistant.
              </p>

              <span className="mt-5 inline-block font-semibold text-gray-400">
                Segera tersedia
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="mt-8 rounded-2xl border border-primary-light bg-primary-light p-6 sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-lg">
                💡
              </div>

              <div>
                <h3 className="font-bold text-gray-900">Tips Belajar</h3>

                <p className="mt-2 leading-relaxed text-gray-600">
                  Pelajari materi secara bertahap dan gunakan video pembelajaran
                  untuk membantu memahami konsep yang masih belum jelas.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;
