import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const initialSettings = {
  platform_name: "",
  platform_description: "",
  contact_email: "",
  contact_phone: "",
  address: "",
  website: "",
};

function AdminSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("id", 1)
        .single();

      if (error) throw error;

      setSettings({
        platform_name: data.platform_name || "",
        platform_description: data.platform_description || "",
        contact_email: data.contact_email || "",
        contact_phone: data.contact_phone || "",
        address: data.address || "",
        website: data.website || "",
      });
    } catch (err) {
      setError(err.message || "Gagal mengambil pengaturan platform.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!settings.platform_name.trim()) {
      setError("Nama platform wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("platform_settings")
        .update({
          platform_name: settings.platform_name.trim(),
          platform_description: settings.platform_description.trim(),
          contact_email: settings.contact_email.trim(),
          contact_phone: settings.contact_phone.trim(),
          address: settings.address.trim(),
          website: settings.website.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", 1);

      if (error) throw error;

      setSuccess("Pengaturan platform berhasil disimpan.");
      await fetchSettings();
    } catch (err) {
      setError(err.message || "Gagal menyimpan pengaturan.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">Memuat pengaturan platform...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Pengaturan Platform
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Kelola profil dan informasi kontak Prima Digital Financial Learning
          Center.
        </p>
      </div>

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

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-800">
              Profil Platform
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi dasar identitas platform PDFLC.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="platform_name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Nama Platform
              </label>
              <input
                id="platform_name"
                name="platform_name"
                type="text"
                value={settings.platform_name}
                onChange={handleChange}
                className={inputClass}
                placeholder="Nama platform"
                required
              />
            </div>

            <div>
              <label
                htmlFor="platform_description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Deskripsi Platform
              </label>
              <textarea
                id="platform_description"
                name="platform_description"
                value={settings.platform_description}
                onChange={handleChange}
                rows={4}
                className={inputClass}
                placeholder="Tuliskan deskripsi singkat platform..."
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-800">
              Informasi Kontak
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Informasi yang dapat digunakan pengguna untuk menghubungi
              pengelola PDFLC.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="contact_email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Kontak
              </label>
              <input
                id="contact_email"
                name="contact_email"
                type="email"
                value={settings.contact_email}
                onChange={handleChange}
                className={inputClass}
                placeholder="contoh@email.com"
              />
            </div>

            <div>
              <label
                htmlFor="contact_phone"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Nomor WhatsApp
              </label>
              <input
                id="contact_phone"
                name="contact_phone"
                type="tel"
                value={settings.contact_phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="08xxxxxxxxxx"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Alamat
              </label>
              <textarea
                id="address"
                name="address"
                value={settings.address}
                onChange={handleChange}
                rows={3}
                className={inputClass}
                placeholder="Masukkan alamat..."
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="website"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Website
              </label>
              <input
                id="website"
                name="website"
                type="url"
                value={settings.website}
                onChange={handleChange}
                className={inputClass}
                placeholder="https://contoh.com"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-slate-900 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminSettings;
