function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-100 px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative isolate overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-7 py-8 text-white sm:px-10 sm:py-10 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-12">
          <div className="absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-24 -left-20 -z-10 h-72 w-72 rounded-full bg-yellow-400/10 blur-2xl" />

          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400 text-2xl text-blue-950 shadow-lg">
                📚
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-wide">PD FLC</p>
                <p className="text-xs text-blue-200">
                  Prima Digital Financial Learning Center
                </p>
              </div>
            </div>

            <div className="mt-8 lg:mt-20">
              <span className="inline-flex rounded-full border border-yellow-300/30 bg-yellow-400/10 px-4 py-2 text-xs font-semibold text-yellow-300">
                Financial Learning Center
              </span>

              <h2 className="mt-5 max-w-md text-3xl font-extrabold leading-tight sm:text-4xl">
                Belajar Keuangan,
                <span className="block text-yellow-400">
                  Bangun Masa Depan.
                </span>
              </h2>

              <p className="mt-5 max-w-md text-sm leading-7 text-blue-100 sm:text-base">
                Tingkatkan pemahaman literasi keuangan dan kembangkan usaha
                melalui pembelajaran yang praktis, sederhana, dan mudah diakses.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 lg:mt-12">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <span className="text-2xl">📖</span>
              <p className="mt-3 text-sm font-bold">Materi Terarah</p>
              <p className="mt-1 text-xs leading-relaxed text-blue-200">
                Belajar keuangan secara bertahap.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <span className="text-2xl">💡</span>
              <p className="mt-3 text-sm font-bold">Untuk UMKM</p>
              <p className="mt-1 text-xs leading-relaxed text-blue-200">
                Mendukung pengelolaan usaha.
              </p>
            </div>
          </div>

          <p className="mt-8 hidden text-xs text-blue-200 lg:block">
            © {new Date().getFullYear()} Prima Digital Financial Learning Center
          </p>
        </aside>

        <main className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
