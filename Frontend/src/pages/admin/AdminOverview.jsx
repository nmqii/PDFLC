function AdminOverview() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section>
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
          Administrasi
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-800">
          Selamat Datang di Admin Panel
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          Kelola Prima Digital Financial Learning Center melalui halaman
          administrasi yang tersedia.
        </p>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600">
            ▤
          </div>

          <h2 className="font-semibold text-slate-800">Manajemen Modul</h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Tambahkan, ubah, dan atur publikasi materi pembelajaran.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
            ◉
          </div>

          <h2 className="font-semibold text-slate-800">Manajemen FAQ</h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Kelola pertanyaan dan jawaban yang digunakan chatbot.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
            ♙
          </div>

          <h2 className="font-semibold text-slate-800">Manajemen Pengguna</h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Lihat akun terdaftar dan atur pengguna yang menjadi CS.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-6">
        <h2 className="font-semibold text-slate-800">Informasi Admin</h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Gunakan menu di sebelah kiri untuk membuka setiap bagian pengelolaan
          PD FLC. Beberapa halaman masih dalam tahap pengembangan.
        </p>
      </section>
    </div>
  );
}

export default AdminOverview;
