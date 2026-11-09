import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error("Login gagal:", {
          message: error.message,
          status: error.status,
          code: error.code,
        });

        setError("Email atau password salah, atau akun belum dapat digunakan.");
        return;
      }

      const userId = data.user?.id;

      if (!userId) {
        await supabase.auth.signOut();
        setError("Sesi login tidak ditemukan. Silakan coba lagi.");
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setError("Profil akun tidak dapat diverifikasi. Silakan coba lagi.");
        return;
      }

      if (profile.role === "admin") {
        navigate("/admin", { replace: true });
      } else if (profile.role === "cs") {
        navigate("/cs", { replace: true });
      } else if (profile.role === "user") {
        navigate("/dashboard", { replace: true });
      } else {
        await supabase.auth.signOut();
        setError("Role akun tidak valid. Silakan hubungi administrator.");
      }
    } catch {
      setError(
        "Terjadi gangguan saat login. Periksa koneksi internet dan coba lagi.",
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

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Selamat Datang Kembali
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Masuk ke akun PD FLC untuk melanjutkan pembelajaran.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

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
                placeholder="Masukkan password"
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
              {loading ? "Memproses..." : "Login"}
            </button>
          </form>

          {/* Register */}
          <p className="mt-6 text-center text-sm text-gray-600">
            Belum punya akun?{" "}
            <Link
              to="/register"
              className="font-semibold text-primary hover:text-primary-dark hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
