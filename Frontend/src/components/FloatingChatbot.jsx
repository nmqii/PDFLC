import { useContext, useEffect, useState } from "react";

import { AuthContext } from "../context/AuthContextValue";
import { supabase } from "../lib/supabaseClient";
import LiveSupportChat from "./LiveSupportChat";

const API_URL = import.meta.env.VITE_API_URL;

function FloatingChatbot() {
  const { user, role, loadingRole } = useContext(AuthContext);

  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState("faq");
  const [questions, setQuestions] = useState([]);
  const [userName, setUserName] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Halo! 👋 Ada yang ingin kamu pelajari tentang literasi keuangan?",
    },
  ]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionRetry, setQuestionRetry] = useState(0);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [error, setError] = useState("");
  const [footerBottom, setFooterBottom] = useState(20);

  useEffect(() => {
    function handleOpenLiveSupport() {
      setActiveView("support");
      setIsOpen(true);
    }

    window.addEventListener("pdflc:open-live-support", handleOpenLiveSupport);

    return () => {
      window.removeEventListener(
        "pdflc:open-live-support",
        handleOpenLiveSupport,
      );
    };
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchUserName() {
      if (!user) {
        if (isMounted) setUserName("");
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("nama")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Gagal mengambil nama pengguna:", error.message);
      }

      if (isMounted) {
        setUserName(data?.nama?.trim() || "");
      }
    }

    fetchUserName();

    return () => {
      isMounted = false;
    };
  }, [user]);

  useEffect(() => {
    const footer = document.getElementById("site-footer");

    if (!footer) return;

    function updateFooterPosition() {
      const footerTop = footer.getBoundingClientRect().top;
      const viewportHeight = window.innerHeight;

      const maxBottom = Math.max(20, viewportHeight - 104);

      const nextBottom = Math.min(
        maxBottom,
        Math.max(20, viewportHeight - footerTop + 20),
      );

      setFooterBottom(nextBottom);
    }

    updateFooterPosition();

    window.addEventListener("scroll", updateFooterPosition, {
      passive: true,
    });

    window.addEventListener("resize", updateFooterPosition);

    return () => {
      window.removeEventListener("scroll", updateFooterPosition);
      window.removeEventListener("resize", updateFooterPosition);
    };
  }, []);

  useEffect(() => {
    if (!isOpen || activeView !== "faq" || questions.length > 0) return;

    let isMounted = true;

    async function fetchQuestions() {
      setLoadingQuestions(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/questions`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Gagal mengambil daftar pertanyaan.");
        }

        if (isMounted) {
          setQuestions(result.questions);
        }
      } catch {
        if (isMounted) {
          setError("Pertanyaan gagal dimuat. Pastikan backend berjalan.");
        }
      } finally {
        if (isMounted) setLoadingQuestions(false);
      }
    }

    fetchQuestions();

    return () => {
      isMounted = false;
    };
  }, [isOpen, activeView, questions.length, questionRetry]);

  async function handleQuestionClick(item) {
    if (loadingAnswer) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: item.question },
    ]);

    setLoadingAnswer(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question_id: item.id,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil jawaban.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: result.answer },
      ]);
    } catch {
      setError("Jawaban gagal dimuat. Silakan coba lagi.");
    } finally {
      setLoadingAnswer(false);
    }
  }

  const welcomeMessage = userName
    ? `Halo, ${userName}! 👋 Senang bertemu denganmu. Ada yang ingin kamu pelajari tentang literasi keuangan hari ini?`
    : "Halo! 👋 Ada yang ingin kamu pelajari tentang literasi keuangan hari ini?";

  const hasUserAsked = messages.some((message) => message.role === "user");

  if (user && (loadingRole || role === "cs" || role === "admin")) {
    return null;
  }

  return (
    <div
      className="fixed right-5 z-50"
      style={{
        bottom: isOpen ? "20px" : `${footerBottom}px`,
      }}
    >
      <section
        aria-label="Chatbot PD FLC"
        aria-hidden={!isOpen}
        className={`absolute bottom-[calc(100%+16px)] right-0 flex h-[min(650px,calc(100dvh-120px))] w-[min(440px,calc(100vw-32px))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none ${
          isOpen
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible pointer-events-none translate-y-4 scale-95 opacity-0"
        }`}
      >
        <header className="flex shrink-0 items-center justify-between bg-blue-600 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8"
                aria-hidden="true"
              >
                <path d="m2 10 10-5 10 5-10 5-10-5Z" />
                <path d="M6 12v5c3 2.5 9 2.5 12 0v-5" />
                <path d="M22 10v6" />
                <path d="M20 19h4" />
              </svg>
            </div>

            <div>
              <h2 className="text-lg font-bold">PDFLC Assistant</h2>
              <p className="mt-1 text-sm text-blue-100">
                Asisten literasi keuangan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg px-3 py-2 text-2xl leading-none transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Tutup chatbot"
            tabIndex={isOpen ? 0 : -1}
          >
            ×
          </button>
        </header>

        <div className="flex shrink-0 gap-2 border-b border-slate-200 bg-white px-4 py-3">
          <button
            type="button"
            onClick={() => setActiveView("faq")}
            aria-pressed={activeView === "faq"}
            className={`flex-1 rounded-lg border border-primary px-3 py-2 text-sm font-semibold transition ${
              activeView === "faq"
                ? "bg-primary text-white"
                : "bg-white text-primary hover:bg-primary-light"
            }`}
          >
            Tanya FAQ
          </button>

          <button
            type="button"
            onClick={() => setActiveView("support")}
            aria-pressed={activeView === "support"}
            className={`flex-1 rounded-lg border border-primary px-3 py-2 text-sm font-semibold transition ${
              activeView === "support"
                ? "bg-primary text-white"
                : "bg-white text-primary hover:bg-primary-light"
            }`}
          >
            Hubungi CS
          </button>
        </div>

        {activeView === "faq" ? (
          <div
            className="flex-1 space-y-4 overflow-y-auto bg-slate-50 p-4"
            aria-live="polite"
          >
            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-sm bg-blue-600 text-white"
                      : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                  }`}
                >
                  {index === 0 && messages.length === 1
                    ? welcomeMessage
                    : message.text}
                </div>
              </div>
            ))}

            {(!hasUserAsked || (!loadingAnswer && messages.length > 1)) && (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-slate-700">
                  💡 Pilih topik yang ingin kamu pelajari:
                </p>

                {loadingQuestions && (
                  <p className="text-sm text-slate-500">Memuat pertanyaan...</p>
                )}

                {questions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={loadingAnswer}
                    onClick={() => handleQuestionClick(item)}
                    className="group w-full rounded-xl border border-slate-200 bg-white p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transform-none motion-reduce:transition-none"
                  >
                    <span className="mb-1 block text-xs font-medium text-blue-600">
                      {item.category}
                    </span>

                    <span className="text-sm leading-relaxed text-slate-700 group-hover:text-blue-700">
                      {item.question}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {loadingAnswer && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
                  Sedang menyiapkan jawaban...
                </div>
              </div>
            )}

            {error && (
              <div className="space-y-2" role="alert">
                <p className="text-sm text-red-600">{error}</p>

                {questions.length === 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setError("");
                      setQuestionRetry((previous) => previous + 1);
                    }}
                    className="text-sm font-medium text-blue-600 underline"
                  >
                    Coba muat ulang pertanyaan
                  </button>
                )}
              </div>
            )}

            {!loadingQuestions &&
              questions.length === 0 &&
              !error &&
              !hasUserAsked && (
                <p className="text-sm text-slate-500">
                  Belum ada pertanyaan tersedia.
                </p>
              )}
          </div>
        ) : (
          <LiveSupportChat />
        )}

        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 py-3">
          <p className="text-center text-xs text-slate-500">
            PDFLC · Teman belajar literasi keuangan 💙
          </p>
        </footer>
      </section>

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-[transform,background-color,box-shadow] duration-200 ease-out hover:scale-105 hover:bg-blue-700 hover:shadow-xl active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300 motion-reduce:transition-none"
        aria-label={isOpen ? "Tutup chatbot" : "Buka chatbot"}
        aria-expanded={isOpen}
        tabIndex={0}
      >
        <span
          className={`transition-transform duration-300 motion-reduce:transition-none ${
            isOpen ? "rotate-90" : "rotate-0"
          }`}
        >
          {isOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path d="M8 10h8M8 14h5m-8 6 1.5-4A8 8 0 1 1 19 17l-4 1.5L5 20Z" />
            </svg>
          )}
        </span>
      </button>
    </div>
  );
}

export default FloatingChatbot;
