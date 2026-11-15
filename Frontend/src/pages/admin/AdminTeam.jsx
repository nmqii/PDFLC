import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const initialForm = {
  name: "",
  group_type: "lecturer",
  role: "Anggota",
  sort_order: 0,
};

const groupOptions = [
  { value: "lecturer", label: "Dosen Pembimbing" },
  { value: "website_developer", label: "Pengembang Website" },
  { value: "video_contributor", label: "Produksi Video Modul" },
];

const roleOptions = {
  lecturer: ["Ketua", "Anggota"],
  website_developer: ["Pengembang Website"],
  video_contributor: ["Kontributor Video Modul"],
};

const getGroupLabel = (value) =>
  groupOptions.find((group) => group.value === value)?.label || value;

function AdminTeam() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchMembers = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("team_members")
      .select("*")
      .order("group_type")
      .order("sort_order")
      .order("created_at");

    if (error) {
      setError(error.message);
      setMembers([]);
    } else {
      setMembers(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "group_type") {
        return {
          ...prev,
          group_type: value,
          role: roleOptions[value][0],
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (member) => {
    setEditingId(member.id);
    setFormData({
      name: member.name,
      group_type: member.group_type,
      role: member.role,
      sort_order: member.sort_order,
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError("Nama anggota wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      name: formData.name.trim(),
      group_type: formData.group_type,
      role: formData.role,
      sort_order: Number(formData.sort_order) || 0,
      updated_at: new Date().toISOString(),
    };

    const result = editingId
      ? await supabase.from("team_members").update(payload).eq("id", editingId)
      : await supabase.from("team_members").insert([payload]);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(
      editingId
        ? "Data anggota berhasil diperbarui."
        : "Anggota berhasil ditambahkan.",
    );

    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);

    await fetchMembers();
    setSaving(false);
  };

  const handleToggleActive = async (member) => {
    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("team_members")
      .update({
        is_active: !member.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", member.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(
      member.is_active
        ? "Anggota berhasil dinonaktifkan."
        : "Anggota berhasil diaktifkan.",
    );

    await fetchMembers();
  };

  const handleDelete = async (member) => {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus ${member.name}?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("team_members")
      .delete()
      .eq("id", member.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess("Anggota berhasil dihapus.");
    await fetchMembers();
  };

  const activeMembers = members.filter((member) => member.is_active);

  const lecturerCount = activeMembers.filter(
    (member) => member.group_type === "lecturer",
  ).length;

  const developerCount = activeMembers.filter(
    (member) => member.group_type === "website_developer",
  ).length;

  const videoCount = activeMembers.filter(
    (member) => member.group_type === "video_contributor",
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Administrasi
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Manajemen Tim
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kelola dosen pembimbing, pengembang website, dan kontributor video
            modul PD FLC.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Tambah Anggota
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

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Dosen Pembimbing", count: lecturerCount },
          { label: "Pengembang Website", count: developerCount },
          { label: "Produksi Video Modul", count: videoCount },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className="mt-2 text-3xl font-bold text-slate-800">
              {item.count}
            </p>
            <p className="mt-1 text-xs text-slate-400">Anggota aktif</p>
          </div>
        ))}
      </section>

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            {editingId ? "Edit Anggota" : "Tambah Anggota Baru"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Nama Lengkap
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Masukkan nama anggota"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Kelompok
              </label>

              <select
                name="group_type"
                value={formData.group_type}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {groupOptions.map((group) => (
                  <option key={group.value} value={group.value}>
                    {group.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Peran
              </label>

              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                {roleOptions[formData.group_type].map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Urutan Tampilan
              </label>

              <input
                type="number"
                name="sort_order"
                min="0"
                value={formData.sort_order}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-1 text-xs text-slate-400">
                Angka lebih kecil akan ditampilkan lebih dahulu.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
              >
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Simpan Anggota"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">Daftar Anggota Tim</h2>
            <p className="mt-1 text-sm text-slate-500">
              Kelola informasi dan status anggota tim PD FLC.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchMembers}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Muat Ulang
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Memuat data anggota...
          </p>
        ) : members.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Belum ada anggota tim. Silakan tambahkan anggota terlebih dahulu.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {members.map((member) => (
              <article
                key={member.id}
                className="flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                      {getGroupLabel(member.group_type)}
                    </span>

                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        member.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {member.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    {member.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">{member.role}</p>

                  <p className="mt-1 text-xs text-slate-400">
                    Urutan: {member.sort_order}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(member)}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(member)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                      member.is_active
                        ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                        : "border-green-200 text-green-700 hover:bg-green-50"
                    }`}
                  >
                    {member.is_active ? "Nonaktifkan" : "Aktifkan"}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(member)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminTeam;
