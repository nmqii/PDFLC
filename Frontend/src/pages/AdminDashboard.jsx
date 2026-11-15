import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const initialForm = {
  title: "",
  description: "",
  youtube_url: "",
  thumbnail_url: "",
  category: "",
  duration: "",
  order_number: 0,
  is_published: false,
};

function getYouTubeThumbnail(url) {
  if (!url) return null;

  try {
    const videoUrl = new URL(url);
    let videoId = "";

    if (videoUrl.hostname === "youtu.be") {
      videoId = videoUrl.pathname.slice(1).split("/")[0];
    } else if (
      ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(
        videoUrl.hostname,
      )
    ) {
      videoId =
        videoUrl.searchParams.get("v") ||
        videoUrl.pathname.split("/").filter(Boolean).pop();
    }

    if (!videoId) return null;

    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  } catch {
    return null;
  }
}

function AdminModuleThumbnail({ module }) {
  const youtubeThumbnail = getYouTubeThumbnail(module.youtube_url);

  const [imageSrc, setImageSrc] = useState(
    module.thumbnail_url || youtubeThumbnail,
  );
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageSrc(module.thumbnail_url || youtubeThumbnail);
    setImageFailed(false);
  }, [module.thumbnail_url, module.youtube_url]);

  function handleImageError() {
    if (imageSrc !== youtubeThumbnail && youtubeThumbnail) {
      setImageSrc(youtubeThumbnail);
    } else {
      setImageFailed(true);
    }
  }

  if (!imageSrc || imageFailed) {
    return (
      <div className="flex h-full items-center justify-center text-2xl font-bold text-primary">
        {module.order_number}
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={module.title}
      onError={handleImageError}
      className="h-full w-full object-cover"
    />
  );
}

function AdminDashboard() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [savingForm, setSavingForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState(initialForm);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchModules = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("modules")
        .select(
          "id, title, description, youtube_url, category, duration, thumbnail_url, order_number, is_published, created_at, updated_at",
        )
        .order("order_number", { ascending: true });

      if (error) throw error;

      setModules(data ?? []);
    } catch (error) {
      console.error("Gagal mengambil modul:", error.message);
      setError("Gagal mengambil data modul.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadModules() {
      const { data, error } = await supabase
        .from("modules")
        .select(
          "id, title, description, youtube_url, category, duration, thumbnail_url, order_number, is_published, created_at, updated_at",
        )
        .order("order_number", { ascending: true });

      if (error) {
        console.error("Gagal mengambil modul:", error.message);
        setError("Gagal mengambil data modul.");
      } else {
        setModules(data ?? []);
      }

      setLoading(false);
    }

    loadModules();
  }, []);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleAdd() {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function handleEdit(module) {
    setEditingId(module.id);

    setFormData({
      title: module.title ?? "",
      description: module.description ?? "",
      youtube_url: module.youtube_url ?? "",
      thumbnail_url: module.thumbnail_url ?? "",
      category: module.category ?? "",
      duration: module.duration ?? "",
      order_number: module.order_number ?? 0,
      is_published: module.is_published ?? false,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function handleCancelForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const title = formData.title.trim();
    const youtubeUrl = formData.youtube_url.trim();

    if (!title || !youtubeUrl) {
      setError("Judul modul dan URL YouTube wajib diisi.");
      return;
    }

    try {
      const parsedUrl = new URL(youtubeUrl);
      const allowedHosts = [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtu.be",
      ];

      if (!allowedHosts.includes(parsedUrl.hostname)) {
        setError("Masukkan URL dari YouTube yang valid.");
        return;
      }
    } catch {
      setError("Format URL YouTube tidak valid.");
      return;
    }

    const payload = {
      title,
      description: formData.description.trim() || null,
      youtube_url: youtubeUrl,
      thumbnail_url: formData.thumbnail_url.trim() || null,
      category: formData.category.trim() || null,
      duration: formData.duration.trim() || null,
      order_number: Number(formData.order_number) || 0,
      is_published: formData.is_published,
    };
    setSavingForm(true);

    try {
      let result;

      if (editingId) {
        result = await supabase
          .from("modules")
          .update({
            ...payload,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);
      } else {
        result = await supabase.from("modules").insert(payload);
      }
      if (result.error) throw result.error;

      setSuccess(
        editingId
          ? "Modul berhasil diperbarui."
          : "Modul berhasil ditambahkan.",
      );

      setShowForm(false);
      setEditingId(null);
      setFormData(initialForm);

      await fetchModules();
    } catch (error) {
      console.error("Gagal menyimpan modul:", error.message);
      setError(
        "Modul gagal disimpan. Silakan periksa kembali data dan izin database.",
      );
    } finally {
      setSavingForm(false);
    }
  }

  async function handleTogglePublish(module) {
    const newStatus = !module.is_published;

    setSavingId(module.id);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("modules")
        .update({
          is_published: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", module.id);

      if (error) throw error;

      setModules((previous) =>
        previous.map((item) =>
          item.id === module.id ? { ...item, is_published: newStatus } : item,
        ),
      );

      setSuccess(
        newStatus
          ? "Modul berhasil dipublikasikan."
          : "Publikasi modul berhasil dibatalkan.",
      );
    } catch (error) {
      console.error("Gagal mengubah status modul:", error.message);
      setError("Status publikasi gagal diperbarui. Silakan coba lagi.");
    } finally {
      setSavingId(null);
    }
  }

  const publishedCount = modules.filter((module) => module.is_published).length;

  const draftCount = modules.filter((module) => !module.is_published).length;

  return (
    <section className="min-h-screen bg-background py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Administrasi
          </p>

          <h1 className="mt-2 text-3xl font-bold text-text sm:text-4xl">
            Dashboard Admin
          </h1>

          <p className="mt-3 text-muted">
            Kelola materi pembelajaran Prima Digital Financial Learning Center.
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-muted">Total Modul</p>
            <p className="mt-2 text-3xl font-bold text-text">
              {modules.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-muted">Modul Terpublikasi</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-muted">Draft</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {draftCount}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-200 bg-white p-5 sm:p-7">
            <h2 className="mb-6 text-xl font-bold text-text">
              {editingId ? "Edit Modul" : "Tambah Modul Baru"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-text">
                  Judul Modul *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="Contoh: Dasar-Dasar Literasi Keuangan"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-text">
                  Deskripsi
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Jelaskan isi materi pembelajaran..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-text">
                  URL Video YouTube *
                </label>
                <input
                  type="url"
                  name="youtube_url"
                  value={formData.youtube_url}
                  onChange={handleChange}
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-text">
                  URL Thumbnail
                </label>
                <input
                  type="url"
                  name="thumbnail_url"
                  value={formData.thumbnail_url}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-text">
                    Kategori
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="Contoh: Literasi Keuangan"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-text">
                    Durasi
                  </label>
                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="Contoh: 15 menit"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-text">
                    Urutan Modul
                  </label>
                  <input
                    type="number"
                    name="order_number"
                    value={formData.order_number}
                    onChange={handleChange}
                    min="0"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 text-sm font-medium text-text">
                <input
                  type="checkbox"
                  name="is_published"
                  checked={formData.is_published}
                  onChange={handleChange}
                  className="h-4 w-4 accent-primary"
                />
                Publikasikan modul setelah disimpan
              </label>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  disabled={savingForm}
                  className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingForm ? "Menyimpan..." : "Simpan Modul"}
                </button>

                <button
                  type="button"
                  onClick={handleCancelForm}
                  disabled={savingForm}
                  className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-text">
              Kelola Modul Pembelajaran
            </h2>
            <p className="mt-1 text-sm text-muted">
              Atur modul yang tersedia untuk pengguna.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={fetchModules}
              disabled={loading}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              Muat Ulang
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              + Tambah Modul
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          {loading ? (
            <p className="p-6 text-sm text-muted">Memuat modul...</p>
          ) : modules.length === 0 ? (
            <p className="p-6 text-sm text-muted">
              Belum ada modul pembelajaran.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {modules.map((module) => (
                <div
                  key={module.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                >
                  <div className="h-20 w-full shrink-0 overflow-hidden rounded-lg bg-primary-light sm:w-28">
                    <AdminModuleThumbnail module={module} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-text">{module.title}</h3>

                    <p className="mt-1 text-sm text-muted">
                      {module.category || "Tanpa kategori"}
                      {module.duration ? ` · ${module.duration}` : ""}
                    </p>

                    <p className="mt-2 line-clamp-2 text-sm text-muted">
                      {module.description || "Belum ada deskripsi."}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        module.is_published
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {module.is_published ? "Terpublikasi" : "Draft"}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleEdit(module)}
                      className="rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-primary-light"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={savingId === module.id}
                      onClick={() => handleTogglePublish(module)}
                      className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        module.is_published
                          ? "border border-amber-300 bg-white text-amber-700 hover:bg-amber-50"
                          : "bg-primary text-white hover:bg-primary-dark"
                      }`}
                    >
                      {savingId === module.id
                        ? "Menyimpan..."
                        : module.is_published
                          ? "Batalkan Publikasi"
                          : "Publikasikan"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default AdminDashboard;
