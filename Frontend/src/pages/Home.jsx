import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Home() {
  const { user } = useAuth();

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#E8EFF9] lg:min-h-[424px]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center px-6 pt-12 sm:px-10 lg:min-h-[424px] lg:flex-row lg:pt-0">
          {/* Teks Hero */}
          <div className="relative z-10 w-full py-4 lg:w-[58%] lg:py-16">
            <p className="text-base font-bold text-[#0645ad]">
              Prima Digital Financial Learning Center
            </p>

            <h1 className="mt-3 text-4xl font-extrabold leading-[1.12] tracking-tight text-[#101b3c] sm:text-5xl lg:text-[48px]">
              Belajar Literasi Keuangan
              <span className="block text-[#0645ad]">dengan Lebih Mudah</span>
            </h1>

            <p className="mt-5 max-w-[540px] text-base leading-relaxed text-[#17223e] sm:text-lg">
              Platform pembelajaran digital yang membantu kamu memahami
              dasar-dasar pengelolaan keuangan dan literasi keuangan secara
              sederhana dan mudah dipahami.
            </p>

            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                to={user ? "/modules" : "/register"}
                className="inline-flex items-center gap-2 rounded-full bg-[#ffc21a] px-7 py-3 font-bold text-gray-900 transition hover:bg-[#f5b600]"
              >
                Mulai Belajar <span>→</span>
              </Link>

              <Link
                to="/about"
                className="rounded-full border-2 border-[#0645ad] px-7 py-3 font-bold text-[#0645ad] transition hover:bg-[#0645ad] hover:text-white"
              >
                Tentang PDFLC
              </Link>
            </div>
          </div>

          {/* Gambar Hero Desktop */}
          <div className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-[58%] lg:block">
            <img
              src="/images/hero-pdflc.jpg"
              alt="Pembelajaran literasi keuangan PD FLC"
              className="h-full w-full object-contain object-right-bottom mix-blend-multiply"
            />
          </div>

          {/* Gambar Hero Mobile */}
          <div className="relative mx-auto mt-5 w-full max-w-[480px] pb-8 lg:hidden">
            <img
              src="/images/hero-pdflc.jpg"
              alt="Pembelajaran literasi keuangan PD FLC"
              className="h-auto w-full object-contain mix-blend-multiply"
            />
          </div>
        </div>
      </section>

      {/* Tentang Singkat */}
      <section className="bg-white py-10 sm:py-12">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 sm:px-10 lg:grid-cols-2 lg:gap-12">
          <div className="overflow-hidden rounded-2xl">
            <img
              src="/images/about-pdflc.jpg"
              alt="Ilustrasi menabung dan mengelola keuangan"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>

          <div className="max-w-xl">
            <p className="text-lg font-bold text-[#0645ad]">Tentang PDFLC</p>

            <h2 className="mt-2 text-3xl font-extrabold leading-tight text-[#101b3c] sm:text-4xl">
              Belajar Keuangan
              <span className="block">Secara Digital</span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#17223e] sm:text-lg">
              PDFLC merupakan platform pembelajaran literasi keuangan digital
              yang dirancang untuk membantu pengguna memahami pengelolaan
              keuangan dengan cara yang lebih praktis, sederhana, dan mudah
              diakses.
            </p>

            <div className="mt-4 h-1 w-14 rounded-full bg-[#ffc21a]" />
          </div>
        </div>
      </section>

      {/* Gambaran Pembelajaran */}
      <section className="bg-[#E7EDF7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="text-xl font-bold text-[#0645ad]">Pembelajaran</p>

            <h2 className="mt-2 text-3xl font-extrabold text-[#101b3c] sm:text-4xl">
              Belajar Sesuai Kebutuhan
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-base font-medium leading-relaxed text-[#17223e] sm:text-lg">
              Pelajari berbagai materi literasi keuangan melalui modul
              pembelajaran dan video yang tersedia di PDFLC.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {/* Modul Pembelajaran */}
            <div className="flex min-h-[128px] items-center gap-4 rounded-2xl border border-white bg-white/95 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0875d1] shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-9 w-9 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 7v14" />
                  <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23z" />
                  <path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5a2.5 2.5 0 0 1 2.5 2z" />
                </svg>
              </div>

              <div>
                <h3 className="font-bold text-[#07377f] sm:text-lg">
                  Modul Pembelajaran
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17223e]">
                  Pelajari materi literasi keuangan melalui modul yang disusun
                  secara sederhana dan mudah dipahami.
                </p>
              </div>
            </div>

            {/* Video Pembelajaran */}
            <div className="flex min-h-[128px] items-center gap-4 rounded-2xl border border-white bg-white/95 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0875d1] shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-9 w-9 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="m10 8 6 4-6 4z" fill="currentColor" stroke="none" />
                </svg>
              </div>

              <div>
                <h3 className="font-bold text-[#07377f] sm:text-lg">
                  Video Pembelajaran
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17223e]">
                  Dapatkan pengalaman belajar melalui video pembelajaran yang
                  tersedia di setiap modul.
                </p>
              </div>
            </div>

            {/* AI Learning Assistant */}
            <div className="flex min-h-[128px] items-center gap-4 rounded-2xl border border-white bg-white/95 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0875d1] shadow-sm">
                <svg
                  viewBox="0 0 24 24"
                  className="h-9 w-9 text-white"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 3v3" />
                  <path d="M10 3h4" />
                  <rect x="4" y="7" width="16" height="13" rx="3" />
                  <path d="M2 12h2M20 12h2" />
                  <circle cx="9" cy="12" r="1" fill="currentColor" />
                  <circle cx="15" cy="12" r="1" fill="currentColor" />
                  <path d="M9 16h6" />
                </svg>
              </div>

              <div>
                <h3 className="font-bold text-[#07377f] sm:text-lg">
                  AI Learning Assistant
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#17223e]">
                  Tanyakan hal yang belum kamu pahami melalui AI Learning
                  Assistant PDFLC.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#E8EFF9] px-6 py-8 md:py-10">
        <div className="relative isolate mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl bg-[#102F60] px-8 py-8 shadow-md md:flex-row md:items-center md:px-16 md:py-7">
          {/* Dekorasi lengkungan kiri */}
          <div className="pointer-events-none absolute -left-20 -top-24 -z-10 h-64 w-64 rounded-[42%] bg-[#174A9C] opacity-90" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 -z-10 h-56 w-56 rounded-full bg-[#2563C7] opacity-70" />

          {/* Teks CTA */}
          <div className="relative">
            <h2 className="text-2xl font-bold text-white md:text-3xl">
              Siap Mulai Belajar?
            </h2>

            <p className="mt-1 text-sm leading-relaxed text-blue-100 md:text-base">
              Daftar sekarang dan mulai pelajari literasi keuangan melalui
              PDFLC.
            </p>
          </div>

          {/* Tombol CTA */}
          <Link
            to={user ? "/dashboard" : "/register"}
            className="relative inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-[#FFC21A] px-7 py-3 font-bold text-gray-900 shadow-sm transition duration-300 hover:-translate-y-1 hover:bg-yellow-400 hover:shadow-lg"
          >
            {user ? "Mulai Belajar" : "Daftar Sekarang"}
            <span className="text-lg">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
