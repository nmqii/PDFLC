import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";

function ModuleDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isCompleted, setIsCompleted] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  // Mengubah berbagai format URL YouTube menjadi URL embed
  function getYoutubeEmbedUrl(url) {
    if (!url) return "";

    try {
      const youtubeUrl = new URL(url);

      // Format:
      // https://www.youtube.com/watch?v=VIDEO_ID
      if (
        youtubeUrl.hostname === "www.youtube.com" ||
        youtubeUrl.hostname === "youtube.com"
      ) {
        if (youtubeUrl.pathname === "/watch") {
          const videoId = youtubeUrl.searchParams.get("v");

          if (videoId) {
            return `https://www.youtube.com/embed/${videoId}`;
          }
        }

        // Format:
        // https://www.youtube.com/embed/VIDEO_ID
        if (youtubeUrl.pathname.startsWith("/embed/")) {
          return url;
        }

        // Format:
        // https://www.youtube.com/shorts/VIDEO_ID
        if (youtubeUrl.pathname.startsWith("/shorts/")) {
          const videoId = youtubeUrl.pathname.split("/shorts/")[1];

          if (videoId) {
            return `https://www.youtube.com/embed/${videoId}`;
          }
        }
      }

      // Format:
      // https://youtu.be/VIDEO_ID
      if (youtubeUrl.hostname === "youtu.be") {
        const videoId = youtubeUrl.pathname.substring(1);

        if (videoId) {
          return `https://www.youtube.com/embed/${videoId}`;
        }
      }

      return "";
    } catch (error) {
      console.error("URL YouTube tidak valid:", error);
      return "";
    }
  }

  // Mengambil data modul
  useEffect(() => {
    async function getModule() {
      const { data, error } = await supabase
        .from("modules")
        .select("*")
        .eq("id", id)
        .eq("is_published", true)
        .single();

      if (error) {
        console.error("Gagal mengambil modul:", error.message);
        setError("Modul tidak ditemukan.");
      } else {
        setModule(data);
      }

      setLoading(false);
    }

    getModule();
  }, [id]);

  // Mengecek apakah modul sudah selesai
  useEffect(() => {
    async function checkProgress() {
      if (!user?.id || !id) {
        return;
      }

      const { data, error } = await supabase
        .from("module_progress")
        .select("id")
        .eq("user_id", user.id)
        .eq("module_id", id)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengecek progres:", error.message);
        return;
      }

      setIsCompleted(Boolean(data));
    }

    checkProgress();
  }, [user, id]);

  // Menandai modul sebagai selesai
  async function handleCompleteModule() {
    if (!user?.id || !module?.id || isCompleted) {
      return;
    }

    setSavingProgress(true);

    const { error } = await supabase.from("module_progress").insert({
      user_id: user.id,
      module_id: module.id,
    });

    if (error) {
      console.error("Gagal menyimpan progres:", error.message);
    } else {
      setIsCompleted(true);
    }

    setSavingProgress(false);
  }

  // Loading
  if (loading) {
    return (
      <div className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-gray-600">Memuat modul...</p>
        </div>
      </div>
    );
  }

  // Error / modul tidak ditemukan
  if (error || !module) {
    return (
      <div className="px-6 py-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-red-600">{error || "Modul tidak ditemukan."}</p>

          <Link
            to="/modules"
            className="mt-4 inline-block text-primary hover:underline"
          >
            ← Kembali ke modul
          </Link>
        </div>
      </div>
    );
  }

  const youtubeEmbedUrl = getYoutubeEmbedUrl(module.youtube_url);

  return (
    <div className="px-6 py-12">
      <div className="mx-auto max-w-5xl">
        {/* Kembali ke daftar modul */}
        <Link
          to="/modules"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Kembali ke Modul
        </Link>

        {/* Informasi modul */}
        <div className="mt-6">
          <p className="text-sm font-medium text-primary">{module.category}</p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            {module.title}
          </h1>

          <p className="mt-4 leading-7 text-gray-600">{module.description}</p>

          {module.duration && (
            <p className="mt-3 text-sm font-medium text-gray-500">
              Durasi: {module.duration}
            </p>
          )}
        </div>

        {/* Video YouTube */}
        <div className="mt-8 overflow-hidden rounded-xl bg-black shadow-sm">
          <div className="aspect-video">
            {youtubeEmbedUrl ? (
              <iframe
                className="h-full w-full"
                src={youtubeEmbedUrl}
                title={module.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="flex h-full items-center justify-center px-6 text-center">
                <p className="text-white">
                  Video belum tersedia atau URL YouTube tidak valid.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Status progres */}
        <div className="mt-6">
          {isCompleted ? (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4">
              <p className="font-semibold text-green-700">
                ✓ Modul sudah selesai
              </p>

              <p className="mt-1 text-sm text-green-600">
                Modul ini sudah tercatat sebagai bagian dari progres belajarmu.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleCompleteModule}
              disabled={savingProgress}
              className="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {savingProgress ? "Menyimpan..." : "✓ Tandai sebagai Selesai"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModuleDetail;
