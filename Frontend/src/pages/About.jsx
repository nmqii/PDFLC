import { Link } from "react-router-dom";

function About() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-primary-light">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="max-w-3xl">
            <p className="font-semibold text-primary">Tentang PD FLC</p>

            <h1 className="mt-3 text-4xl font-bold leading-tight text-gray-900 md:text-5xl">
              Belajar Literasi Keuangan
              <span className="block text-primary">Secara Lebih Mudah</span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-gray-600">
              Prima Digital Financial Learning Center merupakan platform
              pembelajaran digital yang membantu pengguna memahami literasi
              keuangan melalui materi yang sederhana, praktis, dan mudah
              diakses.
            </p>
          </div>
        </div>
      </section>

      {/* Apa itu PD FLC */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <p className="font-semibold text-primary">Apa itu PD FLC?</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Platform Pembelajaran Literasi Keuangan
              </h2>

              <p className="mt-5 leading-relaxed text-gray-600">
                PD FLC dirancang sebagai media pembelajaran digital yang
                membantu pengguna mempelajari dasar-dasar pengelolaan keuangan
                secara bertahap.
              </p>

              <p className="mt-4 leading-relaxed text-gray-600">
                Melalui modul, video pembelajaran, dan AI Learning Assistant,
                pengguna dapat memperoleh materi dan penjelasan yang lebih mudah
                dipahami.
              </p>
            </div>

            <div className="rounded-2xl bg-primary-light p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-2xl">
                👑
              </div>

              <h3 className="mt-5 text-2xl font-bold text-gray-900">
                Belajar dengan Cara yang Praktis
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Materi pembelajaran disajikan secara sederhana agar pengguna
                dapat mempelajari konsep keuangan tanpa merasa terlalu rumit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tujuan */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="font-semibold text-primary">Tujuan</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Membantu Meningkatkan Literasi Keuangan
            </h2>

            <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-gray-600">
              PD FLC hadir untuk membantu pengguna memahami dan menerapkan
              pengetahuan keuangan dalam kehidupan sehari-hari maupun dalam
              pengelolaan usaha.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {/* Pembelajaran */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                👑
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Menyediakan materi literasi keuangan yang sederhana dan mudah
                dipelajari.
              </p>
            </div>

            {/* Pemahaman */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                👑
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Pemahaman
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Membantu pengguna memahami konsep keuangan melalui penjelasan
                yang praktis dan mudah dipahami.
              </p>
            </div>

            {/* AI */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-xl">
                👑
              </div>

              <h3 className="mt-5 text-xl font-bold text-gray-900">
                Pendamping AI
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Memberikan bantuan melalui AI Learning Assistant ketika pengguna
                membutuhkan penjelasan tambahan.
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
            Daftar dan mulai pelajari literasi keuangan melalui PD FLC.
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

export default About;
