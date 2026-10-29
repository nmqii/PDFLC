import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function Register() {
  const navigate = useNavigate();

  const [nama, setNama] = useState("");
  const [namaUmkm, setNamaUmkm] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [konfirmasiPassword, setKonfirmasiPassword] = useState("");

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
      setError("Password minimal 6 karakter.");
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
      setError(
        "Terjadi gangguan saat mendaftar. Periksa koneksi internet dan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-primary-light px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <p className="font-semibold text-primary">
            Prima Digital Financial Learning Center
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">Buat Akun</h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Daftar untuk mulai belajar literasi keuangan bersama PD FLC.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleRegister} className="space-y-5">
            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-600">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm leading-relaxed text-green-700">
                {success}
              </div>
            )}

            {/* Nama */}
            <div>
              <label
                htmlFor="nama"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Nama
              </label>

              <input
                id="nama"
                type="text"
                value={nama}
                onChange={(event) => setNama(event.target.value)}
                placeholder="Nama lengkap"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              />
            </div>

            {/* Nama UMKM */}
            <div>
              <label
                htmlFor="namaUmkm"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Nama UMKM
              </label>

              <input
                id="namaUmkm"
                type="text"
                value={namaUmkm}
                onChange={(event) => setNamaUmkm(event.target.value)}
                placeholder="Nama usaha / UMKM"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@email.com"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimal 6 karakter"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              />
            </div>

            {/* Konfirmasi Password */}
            <div>
              <label
                htmlFor="konfirmasiPassword"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Konfirmasi Password
              </label>

              <input
                id="konfirmasiPassword"
                type="password"
                value={konfirmasiPassword}
                onChange={(event) => setKonfirmasiPassword(event.target.value)}
                placeholder="Ulangi password"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary-light"
              />
            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-gray-900 transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Mendaftarkan..." : "Daftar"}
            </button>
          </form>

          {/* Login */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Sudah punya akun?{" "}
            <Link
              to="/login"
              className="font-semibold text-primary hover:text-primary-dark hover:underline"
            >
              Login sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
