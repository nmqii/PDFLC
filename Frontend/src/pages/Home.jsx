import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="bg-primary-light">
        <div className="mx-auto flex min-h-130 max-w-7xl items-center px-6 py-20">
          <div className="max-w-3xl">
            <p className="mb-4 font-semibold text-primary">
              Prima Digital Financial Learning Center
            </p>

            <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
              Belajar Literasi Keuangan
              <span className="block text-primary">dengan Lebih Mudah</span>
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-gray-600">
              Platform pembelajaran digital yang membantu kamu memahami
              dasar-dasar pengelolaan keuangan dan literasi keuangan secara
              sederhana dan mudah dipahami.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/register"
                className="rounded-lg bg-accent px-6 py-3 font-semibold text-gray-900 transition hover:bg-accent-dark"
              >
                Mulai Belajar
              </Link>

              <Link
                to="/about"
                className="rounded-lg border border-primary px-6 py-3 font-semibold text-primary transition hover:bg-primary-light"
              >
                Tentang PDFLC
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tentang Singkat */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-3xl">
            <p className="font-semibold text-primary">Tentang PD FLC</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Belajar Keuangan Secara Digital
            </h2>

            <p className="mt-5 text-lg leading-relaxed text-gray-600">
              PDFLC merupakan platform pembelajaran literasi keuangan digital
              yang dirancang untuk membantu pengguna memahami pengelolaan
              keuangan dengan cara yang lebih praktis, sederhana, dan mudah
              diakses.
            </p>
          </div>
        </div>
      </section>

      {/* Gambaran Pembelajaran */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="font-semibold text-primary">Pembelajaran</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Belajar Sesuai Kebutuhan
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-gray-600">
              Pelajari berbagai materi literasi keuangan melalui modul
              pembelajaran dan video yang tersedia di PD FLC.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {/* Modul */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                Soon
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                Modul Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Pelajari materi literasi keuangan melalui modul yang disusun
                secara sederhana dan mudah dipahami.
              </p>
            </div>

            {/* Video */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                Soon
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                Video Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Dapatkan pengalaman belajar melalui video pembelajaran yang
                tersedia di setiap modul.
              </p>
            </div>

            {/* AI */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                Soon
              </div>

              <h3 className="text-xl font-bold text-gray-900">
                AI Learning Assistant
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Tanyakan hal yang belum kamu pahami melalui AI Learning
                Assistant PDFLC.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Siap Mulai Belajar?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-primary-light">
            Daftar sekarang dan mulai pelajari literasi keuangan melalui PDFLC.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-accent px-7 py-3 font-semibold text-gray-900 transition hover:bg-accent-dark"
          >
            Daftar Sekarang
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Home;
