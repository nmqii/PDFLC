import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import AuthLayout from "../layouts/AuthLayout";

function Register() {
  const navigate = useNavigate();

  const [nama, setNama] = useState("");
  const [namaUmkm, setNamaUmkm] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!nama.trim() || !namaUmkm.trim() || !email.trim()) {
      setError("Nama, nama UMKM, dan email wajib diisi.");
      return;
    }

    if (password !== konfirmasiPassword) {
      setError("Konfirmasi password tidak sesuai.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal terdiri dari 6 karakter.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nama: nama.trim(),
            nama_umkm: namaUmkm.trim(),
          },
        },
      });

      if (error) {
        setError(error.message);
        return;
      }

      if (data.session) {
        navigate("/dashboard");
        return;
      }

      setSuccess(
        "Registrasi berhasil. Silakan cek email dan klik tautan verifikasi sebelum login.",
      );
    } catch {
      setError("Terjadi gangguan saat registrasi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:bg-white focus:ring-4 focus:ring-blue-100";

  const iconClass =
    "absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400";

  return (
    <AuthLayout>
      <div className="mb-6">
        <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-primary">
          PENDAFTARAN AKUN PDFLC
        </span>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Buat Akun
          <span className="block text-primary">Baru Kamu</span>
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Bergabunglah dan mulai tingkatkan pemahaman literasi keuanganmu.
        </p>
      </div>

      <form onSubmit={handleRegister} className="space-y-3.5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-green-200 bg-green-50 p-3 text-xs leading-relaxed text-green-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
            <span>{success}</span>
          </div>
        )}

        <div>
          <label
            htmlFor="nama"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nama Lengkap
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className={iconClass}
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>

            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              placeholder="Masukkan nama lengkap"
              autoComplete="name"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="namaUmkm"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Nama UMKM
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className={iconClass}
              aria-hidden="true"
            >
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
            </svg>

            <input
              id="namaUmkm"
              type="text"
              value={namaUmkm}
              onChange={(event) => setNamaUmkm(event.target.value)}
              placeholder="Masukkan nama usaha"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Alamat Email
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className={iconClass}
              aria-hidden="true"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Password
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className={iconClass}
              aria-hidden="true"
            >
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>

            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 6 karakter"
              autoComplete="new-password"
              required
              className={`${inputClass} pr-11`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((previous) => !previous)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-primary"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
            >
              <span className="text-xs font-medium">
                {showPassword ? "Sembunyi" : "Lihat"}
              </span>
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="konfirmasiPassword"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Konfirmasi Password
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              className={iconClass}
              aria-hidden="true"
            >
              <rect x="4" y="10" width="16" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>

            <input
              id="konfirmasiPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={konfirmasiPassword}
              onChange={(event) => setKonfirmasiPassword(event.target.value)}
              placeholder="Ulangi password"
              autoComplete="new-password"
              required
              className={`${inputClass} pr-11`}
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword((previous) => !previous)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-primary"
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan password"
                  : "Tampilkan password"
              }
            >
              <span className="text-xs font-medium">
                {showConfirmPassword ? "Sembunyi" : "Lihat"}
              </span>
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-bold text-slate-900 shadow-md shadow-yellow-500/20 transition hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          {loading ? "Memproses Pendaftaran..." : "Daftar Sekarang"}

          {!loading && (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M5 12h14m-7-7 7 7-7 7" />
            </svg>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-[10px] text-slate-400">SUDAH MEMILIKI AKUN?</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <p className="text-center text-xs text-slate-600 sm:text-sm">
        Silakan masuk menggunakan akunmu.
        <Link
          to="/login"
          className="ml-1 font-bold text-primary transition hover:text-blue-800 hover:underline"
        >
          Login
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
