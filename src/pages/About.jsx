import { Link } from "react-router-dom";
function About() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-green-50 py-20">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="font-semibold text-green-600">Tentang PD FLC</p>

          <h1 className="mt-3 text-4xl font-bold text-gray-900 md:text-5xl">
            Prima Digital Financial Learning Center
          </h1>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-relaxed text-gray-600">
            Platform pembelajaran digital yang dirancang untuk membantu
            masyarakat memahami literasi keuangan secara sederhana, praktis, dan
            mudah diakses.
          </p>
        </div>
      </section>

      {/* Apa itu PD FLC */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <p className="font-semibold text-green-600">Mengenal PD FLC</p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Apa itu PD FLC?
              </h2>
            </div>

            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                PD FLC atau Prima Digital Financial Learning Center merupakan
                platform pembelajaran literasi keuangan berbasis digital.
              </p>

              <p>
                Platform ini menyediakan materi pembelajaran yang dapat membantu
                pengguna memahami berbagai dasar pengelolaan keuangan melalui
                modul dan video pembelajaran.
              </p>

              <p>
                PD FLC juga menyediakan AI Learning Assistant yang dapat
                membantu pengguna memahami materi dan mendapatkan penjelasan
                mengenai topik literasi keuangan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tujuan */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-semibold text-green-600">Tujuan</p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900">
              Mendorong Pemahaman Literasi Keuangan
            </h2>

            <p className="mt-5 leading-relaxed text-gray-600">
              PD FLC dikembangkan sebagai media pembelajaran yang dapat membantu
              pengguna memperoleh pengetahuan keuangan secara lebih mudah dan
              terstruktur.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="text-3xl">📚</div>

              <h3 className="mt-4 text-xl font-bold text-gray-900">
                Pembelajaran
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Menyediakan materi pembelajaran literasi keuangan yang mudah
                dipahami.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="text-3xl">💡</div>

              <h3 className="mt-4 text-xl font-bold text-gray-900">
                Pemahaman
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Membantu pengguna memahami konsep keuangan melalui contoh dan
                materi yang sederhana.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="text-3xl">🤖</div>

              <h3 className="mt-4 text-xl font-bold text-gray-900">
                Pendamping AI
              </h3>

              <p className="mt-3 leading-relaxed text-gray-600">
                Membantu menjawab pertanyaan pengguna mengenai materi
                pembelajaran melalui AI Learning Assistant.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-green-600 py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white md:text-4xl">
            Mulai Belajar Bersama PD FLC
          </h2>

          <p className="mt-4 text-green-50">
            Daftar dan akses berbagai materi pembelajaran literasi keuangan.
          </p>

          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-white px-7 py-3 font-semibold text-green-700 transition hover:bg-gray-100"
          >
            Daftar Sekarang
          </Link>
        </div>
      </section>
    </div>
  );
}

export default About;
