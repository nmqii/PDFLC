import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

function ModuleDetail() {
  const { id } = useParams();

  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
            className="mt-4 inline-block text-green-600 hover:underline"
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
          className="text-sm font-medium text-green-600 hover:underline"
        >
          ← Kembali ke Modul
        </Link>

        {/* Informasi modul */}
        <div className="mt-6">
          <p className="text-sm font-medium text-green-600">
            {module.category}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            {module.title}
          </h1>

          <p className="mt-4 leading-7 text-gray-600">{module.description}</p>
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
      </div>
    </div>
  );
}

export default ModuleDetail;
