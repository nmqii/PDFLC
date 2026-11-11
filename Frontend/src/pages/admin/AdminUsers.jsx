import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const API_URL = import.meta.env.VITE_API_URL;
const ADMIN_API_URL = API_URL.replace(/\/api\/ai\/?$/, "/api/admin");

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [openMenuUserId, setOpenMenuUserId] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("Sesi login tidak ditemukan.");
      }

      const response = await fetch(`${ADMIN_API_URL}/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil data pengguna.");
      }

      setUsers(result.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (user) => {
    const newRole = user.role === "user" ? "cs" : "user";

    const confirmation = window.confirm(
      `Apakah kamu yakin ingin mengubah role ${user.nama} menjadi ${newRole.toUpperCase()}?`,
    );

    if (!confirmation) return;

    setUpdatingUserId(user.id);
    setError("");
    setSuccess("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const token = sessionData.session?.access_token;

      if (!token) {
        throw new Error("Sesi login tidak ditemukan.");
      }

      const response = await fetch(`${ADMIN_API_URL}/users/${user.id}/role`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: newRole }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengubah role pengguna.");
      }

      setSuccess(result.message);
      await fetchUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingUserId(null);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const keyword = search.toLowerCase();

    return (
      user.nama?.toLowerCase().includes(keyword) ||
      user.nama_umkm?.toLowerCase().includes(keyword) ||
      user.email?.toLowerCase().includes(keyword)
    );
  });

  const csCount = users.filter((user) => user.role === "cs").length;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Administrasi
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Manajemen Pengguna
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kelola akun pengguna dan Customer Service PD FLC.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Muat Ulang
        </button>
      </section>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Pengguna</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {users.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Customer Service</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{csCount}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-6">
          <h2 className="font-bold text-slate-800">Daftar Pengguna</h2>

          <p className="mt-1 text-sm text-slate-500">
            Daftar akun yang terdaftar di PD FLC.
          </p>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, UMKM, atau email..."
            className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Memuat data pengguna...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Tidak ada pengguna yang ditemukan.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((user) => (
              <article
                key={user.id}
                className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-slate-800">
                      {user.nama}
                    </h3>

                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-700"
                          : user.role === "cs"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-green-100 text-green-700"
                      }`}
                    >
                      {user.role.toUpperCase()}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    {user.nama_umkm}
                  </p>

                  <p className="mt-1 break-all text-sm text-slate-500">
                    {user.email || "Email tidak tersedia"}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Bergabung:{" "}
                    {new Date(user.created_at).toLocaleDateString("id-ID")}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-sm text-slate-400">
                    {user.role === "admin"
                      ? "Administrator"
                      : user.role === "cs"
                        ? "Customer Service"
                        : "Pengguna"}
                  </div>

                  {user.role !== "admin" && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuUserId(
                            openMenuUserId === user.id ? null : user.id,
                          )
                        }
                        aria-label="Menu aksi pengguna"
                        aria-expanded={openMenuUserId === user.id}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-black transition hover:bg-slate-100"
                      >
                        <span className="text-3xl font-bold leading-none text-black">
                          ⋮
                        </span>
                      </button>

                      {openMenuUserId === user.id && (
                        <div className="absolute right-0 top-full z-30 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                          <button
                            type="button"
                            disabled={updatingUserId === user.id}
                            onClick={() => {
                              setOpenMenuUserId(null);
                              updateUserRole(user);
                            }}
                            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
                          >
                            <icon
                              name={
                                user.role === "user" ? "headset" : "user-round"
                              }
                              size="md"
                            />

                            {updatingUserId === user.id
                              ? "Memproses..."
                              : user.role === "user"
                                ? "Jadikan Customer Service"
                                : "Kembalikan ke User"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminUsers;
