import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

const initialForm = {
  question: "",
  answer: "",
  category: "",
};

function AdminFAQ() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchFaqs = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("chatbot_questions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setFaqs([]);
    } else {
      setFaqs(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (faq) => {
    setEditingId(faq.id);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category || "",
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

    if (!formData.question.trim() || !formData.answer.trim()) {
      setError("Pertanyaan dan jawaban wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      question: formData.question.trim(),
      answer: formData.answer.trim(),
      category: formData.category.trim() || null,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (editingId) {
      result = await supabase
        .from("chatbot_questions")
        .update(payload)
        .eq("id", editingId);
    } else {
      result = await supabase.from("chatbot_questions").insert([payload]);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSuccess(
      editingId ? "FAQ berhasil diperbarui." : "FAQ berhasil ditambahkan.",
    );

    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);

    await fetchFaqs();
    setSaving(false);
  };

  const handleToggleActive = async (faq) => {
    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("chatbot_questions")
      .update({
        is_active: !faq.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", faq.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(
      faq.is_active
        ? "FAQ berhasil dinonaktifkan."
        : "FAQ berhasil diaktifkan.",
    );

    await fetchFaqs();
  };

  const activeCount = faqs.filter((faq) => faq.is_active).length;
  const inactiveCount = faqs.length - activeCount;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            Administrasi
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-800">
            Manajemen FAQ
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Kelola pertanyaan dan jawaban untuk chatbot PD FLC.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          + Tambah FAQ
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
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total FAQ</p>
          <p className="mt-2 text-3xl font-bold text-slate-800">
            {faqs.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">FAQ Aktif</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">FAQ Nonaktif</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">
            {inactiveCount}
          </p>
        </div>
      </section>

      {showForm && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-bold text-slate-800">
            {editingId ? "Edit FAQ" : "Tambah FAQ Baru"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Pertanyaan
              </label>

              <input
                type="text"
                name="question"
                value={formData.question}
                onChange={handleChange}
                placeholder="Masukkan pertanyaan"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Jawaban
              </label>

              <textarea
                name="answer"
                value={formData.answer}
                onChange={handleChange}
                rows={5}
                placeholder="Masukkan jawaban chatbot"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Kategori
              </label>

              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                placeholder="Contoh: Literasi Keuangan"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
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
                    : "Simpan FAQ"}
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
            <h2 className="font-bold text-slate-800">Daftar Pertanyaan FAQ</h2>
            <p className="mt-1 text-sm text-slate-500">
              FAQ yang aktif dapat digunakan oleh chatbot.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchFaqs}
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Muat Ulang
          </button>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Memuat data FAQ...
          </p>
        ) : faqs.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">
            Belum ada data FAQ.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {faqs.map((faq) => (
              <article
                key={faq.id}
                className="flex flex-col gap-4 p-6 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                      {faq.category || "Tanpa Kategori"}
                    </span>

                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        faq.is_active
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {faq.is_active ? "Aktif" : "Nonaktif"}
                    </span>
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    {faq.question}
                  </h3>

                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-500">
                    {faq.answer}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(faq)}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(faq)}
                    className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                      faq.is_active
                        ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                        : "border-green-200 text-green-700 hover:bg-green-50"
                    }`}
                  >
                    {faq.is_active ? "Nonaktifkan" : "Aktifkan"}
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

export default AdminFAQ;
