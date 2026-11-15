function AuthLayout({ children }) {
  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-blue-100 via-slate-100 to-yellow-50 px-3 py-5 sm:px-6 sm:py-8">
      {/* Background grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.25]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(37, 99, 235, 0.12) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37, 99, 235, 0.12) 1px, transparent 1px)
          `,
          backgroundSize: "45px 45px",
        }}
      />

      {/* Background gradients */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-300/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 -bottom-40 h-[560px] w-[560px] rounded-full bg-yellow-300/40 blur-3xl" />
      <div className="pointer-events-none absolute right-[25%] top-[35%] h-72 w-72 rounded-full bg-blue-200/30 blur-3xl" />

      {/* Decorative shapes */}
      <div className="pointer-events-none absolute left-[7%] top-[13%] h-24 w-24 rotate-12 rounded-3xl border-2 border-blue-400/30" />
      <div className="pointer-events-none absolute bottom-[12%] left-[12%] h-16 w-16 rotate-45 rounded-2xl bg-yellow-300/30" />
      <div className="pointer-events-none absolute right-[8%] top-[12%] h-32 w-32 rounded-full border-[14px] border-blue-300/30" />
      <div className="pointer-events-none absolute bottom-[10%] right-[12%] h-20 w-20 rounded-full bg-blue-300/30" />

      {/* Main card */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/80 bg-white shadow-2xl shadow-blue-950/10 lg:min-h-[620px] lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative isolate flex min-h-[230px] flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-700 px-6 py-7 text-white sm:px-9 sm:py-9 lg:min-h-[620px] lg:px-11 lg:py-10">
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.13]"
            style={{
              backgroundImage: `
                radial-gradient(circle, #ffffff 1px, transparent 1.5px),
                linear-gradient(135deg, transparent 48%, #ffffff 49%, transparent 50%)
              `,
              backgroundSize: "22px 22px, 90px 90px",
            }}
          />

          <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full border-[45px] border-yellow-400/10" />

          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-yellow-300/30 bg-yellow-400 text-base font-extrabold text-blue-950 shadow-lg">
                PD
              </div>

              <div>
                <p className="text-lg font-extrabold tracking-wide">PDFLC</p>
                <p className="mt-0.5 max-w-[220px] text-[11px] leading-relaxed text-blue-200">
                  Prima Digital Financial Learning Center
                </p>
              </div>
            </div>
          </div>

          <div className="relative my-8 lg:my-0">
            <div className="mb-5 h-1 w-12 rounded-full bg-yellow-400" />

            <h2 className="max-w-md text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
              Belajar Keuangan,
              <span className="mt-1 block text-yellow-400">
                Bangun Masa Depan.
              </span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100">
              Tingkatkan literasi keuangan dan kembangkan usaha melalui
              pembelajaran yang praktis dan mudah dipahami.
            </p>
          </div>

          <div className="hidden lg:block">
            <p className="text-xs text-blue-200">
              © {new Date().getFullYear()} Prima Digital Financial Learning
              Center
            </p>
          </div>
        </aside>

        <main className="relative isolate flex items-center justify-center overflow-hidden bg-gradient-to-br from-white via-slate-50 to-blue-50/70 px-5 py-8 sm:px-9 sm:py-10 lg:px-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle, rgba(37, 99, 235, 0.12) 1px, transparent 1.5px)",
              backgroundSize: "22px 22px",
            }}
          />

          <div className="relative z-10 w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  );
}

export default AuthLayout;
