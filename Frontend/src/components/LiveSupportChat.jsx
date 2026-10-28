import { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { supabase } from "../lib/supabaseClient";

function LiveSupportChat() {
  const { user } = useContext(AuthContext);

  const [conversationId, setConversationId] = useState(null);
  const [conversationStatus, setConversationStatus] = useState("open");
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    let active = true;
    let channels = [];

    async function initializeChat() {
      setLoading(true);
      setError("");

      try {
        const { data: existing, error: findError } = await supabase
          .from("support_conversations")
          .select("id, status")
          .eq("user_id", user.id)
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (findError) throw findError;

        let currentConversationId = existing?.id;

        if (!currentConversationId) {
          const { data: created, error: createError } = await supabase
            .from("support_conversations")
            .insert({
              user_id: user.id,
              status: "open",
            })
            .select("id, status")
            .single();

          if (createError) throw createError;

          currentConversationId = created.id;
        }

        if (!active) return;

        setConversationId(currentConversationId);
        setConversationStatus("open");

        const messagesChannel = supabase
          .channel(`support-messages-${currentConversationId}`)
          .on(
            "postgres_changes",
            {
              event: "INSERT",
              schema: "public",
              table: "support_messages",
              filter: `conversation_id=eq.${currentConversationId}`,
            },
            (payload) => {
              if (!active) return;

              setMessages((previous) => {
                if (previous.some((item) => item.id === payload.new.id)) {
                  return previous;
                }

                return [...previous, payload.new].sort(
                  (a, b) =>
                    new Date(a.created_at).getTime() -
                    new Date(b.created_at).getTime(),
                );
              });
            },
          )
          .subscribe();

        const conversationChannel = supabase
          .channel(`support-status-${currentConversationId}`)
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "support_conversations",
              filter: `id=eq.${currentConversationId}`,
            },
            (payload) => {
              if (!active) return;

              setConversationStatus(payload.new.status);

              if (payload.new.status === "closed") {
                setError("");
                setMessageText("");
              }
            },
          )
          .subscribe();

        channels = [messagesChannel, conversationChannel];

        const { data: initialMessages, error: messagesError } = await supabase
          .from("support_messages")
          .select("id, conversation_id, sender_id, body, created_at")
          .eq("conversation_id", currentConversationId)
          .order("created_at", { ascending: true });

        if (messagesError) throw messagesError;

        if (active) setMessages(initialMessages || []);
      } catch (err) {
        console.error("Gagal membuka live chat:", err.message);

        if (active) {
          setError("Live chat belum dapat dibuka. Silakan coba lagi.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initializeChat();

    return () => {
      active = false;
      channels.forEach((channel) => supabase.removeChannel(channel));
    };
  }, [user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, conversationStatus]);

  async function handleSend(event) {
    event.preventDefault();

    const body = messageText.trim();

    if (
      !body ||
      !conversationId ||
      !user?.id ||
      sending ||
      conversationStatus !== "open"
    ) {
      return;
    }

    setSending(true);
    setError("");

    try {
      const { error: sendError } = await supabase
        .from("support_messages")
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          body,
        });

      if (sendError) {
        if (sendError.code === "42501") {
          setConversationStatus("closed");
          setError("");
          return;
        }

        throw sendError;
      }

      setMessageText("");
    } catch (err) {
      console.error("Gagal mengirim pesan:", err.message);
      setError("Pesan gagal dikirim. Silakan coba kembali.");
    } finally {
      setSending(false);
    }
  }

  function formatMessageTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (!user) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-sm text-slate-600">
          Silakan login terlebih dahulu untuk menghubungi CS.
        </p>
        <a
          href="/login"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Login
        </a>
      </div>
    );
  }

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">
          <p className="font-semibold">Layanan Bantuan PDFLC</p>
          <p className="mt-1">
            Sampaikan pertanyaanmu. CS akan membalas melalui percakapan ini saat
            tersedia.
          </p>
        </div>

        {loading && (
          <p className="text-sm text-slate-500">
            Menghubungkan ke layanan CS...
          </p>
        )}

        {!loading && !error && messages.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-500">
            Belum ada pesan. Silakan tulis pertanyaanmu.
          </p>
        )}

        {messages.map((message) => {
          const isOwnMessage = message.sender_id === user.id;

          return (
            <div
              key={message.id}
              className={`flex ${
                isOwnMessage ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  isOwnMessage
                    ? "rounded-br-sm bg-blue-600 text-white"
                    : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {message.body}
                <p
                  className={`mt-1 text-[10px] ${
                    isOwnMessage ? "text-blue-100" : "text-slate-400"
                  }`}
                >
                  {formatMessageTime(message.created_at)}
                </p>
              </div>
            </div>
          );
        })}

        {conversationStatus === "closed" && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
          >
            <p className="font-semibold">Percakapan telah diselesaikan</p>
            <p className="mt-1">
              Customer Service telah menutup percakapan ini. Kamu tidak dapat
              mengirim pesan baru pada percakapan tersebut.
            </p>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white p-3"
      >
        <input
          type="text"
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          placeholder={
            conversationStatus === "closed"
              ? "Percakapan telah selesai"
              : "Tulis pesan untuk CS..."
          }
          maxLength={4000}
          disabled={
            loading ||
            !conversationId ||
            sending ||
            conversationStatus !== "open"
          }
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3 text-sm leading-normal outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          aria-label="Pesan untuk CS"
        />

        <button
          type="submit"
          disabled={
            loading ||
            !conversationId ||
            !messageText.trim() ||
            sending ||
            conversationStatus !== "open"
          }
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? "..." : "Kirim"}
        </button>
      </form>
    </>
  );
}

export default LiveSupportChat;
