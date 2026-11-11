import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";

function AdminSupport() {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState("");

  const fetchConversations = useCallback(async () => {
    const { data, error: conversationError } = await supabase
      .from("support_conversations")
      .select("id, user_id, assigned_cs_id, status, created_at, updated_at")
      .order("updated_at", { ascending: false });

    if (conversationError) {
      setError(conversationError.message);
      return;
    }

    const items = data ?? [];

    if (items.length === 0) {
      setConversations([]);
      setProfiles({});
      setSelectedConversation(null);
      setError("");
      return;
    }

    const profileIds = [
      ...new Set(
        items.flatMap((item) =>
          [item.user_id, item.assigned_cs_id].filter(Boolean),
        ),
      ),
    ];

    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, nama, nama_umkm, role")
      .in("id", profileIds);

    if (profileError) {
      setError(profileError.message);
      return;
    }

    const profileMap = {};

    (profileData ?? []).forEach((profile) => {
      profileMap[profile.id] = profile;
    });

    setConversations(items);
    setProfiles(profileMap);

    setSelectedConversation((current) => {
      if (!current) return null;

      return items.find((item) => item.id === current.id) ?? null;
    });

    setError("");
  }, []);

  const fetchMessages = useCallback(async (conversationId) => {
    const { data, error } = await supabase
      .from("support_messages")
      .select("id, conversation_id, sender_id, body, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    return { data, error };
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      await fetchConversations();

      if (active) {
        setLoading(false);
      }
    }

    load();

    const conversationChannel = supabase
      .channel("admin-support-conversations")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "support_conversations",
        },
        () => {
          fetchConversations();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(conversationChannel);
    };
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    }

    let active = true;

    async function loadMessages() {
      setLoadingMessages(true);

      const { data, error } = await fetchMessages(selectedConversation.id);

      if (!active) return;

      if (error) {
        setError(error.message);
      } else {
        setMessages(data ?? []);
        setError("");
      }

      setLoadingMessages(false);
    }

    loadMessages();

    const messageChannel = supabase
      .channel(`admin-support-messages-${selectedConversation.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "support_messages",
          filter: `conversation_id=eq.${selectedConversation.id}`,
        },
        () => {
          loadMessages();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(messageChannel);
    };
  }, [selectedConversation, fetchMessages]);

  const openCount = conversations.filter(
    (item) => item.status === "open",
  ).length;

  const closedCount = conversations.filter(
    (item) => item.status === "closed",
  ).length;

  function formatDate(timestamp) {
    return new Date(timestamp).toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function formatTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Live Support Monitoring
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Pantau percakapan antara pengguna dan Customer Service PDFLC.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Percakapan</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {conversations.length}
          </p>
        </div>

        <div className="rounded-xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-slate-500">Percakapan Terbuka</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">{openCount}</p>
        </div>

        <div className="rounded-xl border border-green-100 bg-white p-5">
          <p className="text-sm text-slate-500">Percakapan Selesai</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {closedCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r">
          <div className="border-b border-slate-200 p-4">
            <h2 className="font-semibold text-slate-900">Daftar Percakapan</h2>
            <p className="mt-1 text-xs text-slate-500">
              Pilih percakapan untuk melihat riwayat pesan.
            </p>
          </div>

          {loading ? (
            <p className="p-4 text-sm text-slate-500">Memuat percakapan...</p>
          ) : conversations.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Belum ada percakapan.</p>
          ) : (
            <div className="max-h-[600px] overflow-y-auto">
              {conversations.map((conversation) => {
                const profile = profiles[conversation.user_id];
                const csProfile = profiles[conversation.assigned_cs_id];
                const active = selectedConversation?.id === conversation.id;

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => {
                      if (active) return;

                      setError("");
                      setMessages([]);
                      setLoadingMessages(true);
                      setSelectedConversation(conversation);
                    }}
                    className={`w-full border-b border-slate-100 p-4 text-left transition ${
                      active ? "bg-blue-50" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {profile?.nama || "Pengguna"}
                      </p>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                          conversation.status === "open"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {conversation.status === "open" ? "Terbuka" : "Selesai"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {profile?.nama_umkm || "Pengguna PDFLC"}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      CS: {csProfile?.nama || "Belum ditugaskan"}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      {formatDate(conversation.updated_at)}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        <section className="flex min-h-[600px] min-w-0 flex-col">
          {!selectedConversation ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <div>
                <p className="font-semibold text-slate-700">Pilih percakapan</p>
                <p className="mt-2 text-sm text-slate-500">
                  Riwayat pesan akan ditampilkan di sini.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">
                      {profiles[selectedConversation.user_id]?.nama ||
                        "Pengguna"}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      CS:{" "}
                      {profiles[selectedConversation.assigned_cs_id]?.nama ||
                        "Belum ditugaskan"}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedConversation.status === "open"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {selectedConversation.status === "open"
                      ? "Terbuka"
                      : "Selesai"}
                  </span>
                </div>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-4">
                {loadingMessages ? (
                  <p className="text-sm text-slate-500">Memuat pesan...</p>
                ) : messages.length === 0 ? (
                  <p className="text-center text-sm text-slate-500">
                    Belum ada pesan.
                  </p>
                ) : (
                  messages.map((message) => {
                    const sender = profiles[message.sender_id];

                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          sender?.role === "cs"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            sender?.role === "cs"
                              ? "bg-blue-600 text-white"
                              : "border border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          <p className="mb-1 text-[10px] font-semibold opacity-75">
                            {sender?.nama ||
                              (sender?.role === "admin"
                                ? "Administrator"
                                : "Pengguna")}
                          </p>

                          <p className="whitespace-pre-wrap break-words text-sm">
                            {message.body}
                          </p>

                          <p className="mt-2 text-right text-[10px] opacity-70">
                            {formatTime(message.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="border-t border-slate-200 bg-white p-3">
                <p className="text-center text-xs text-slate-500">
                  Mode pemantauan — Admin hanya dapat melihat percakapan.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminSupport;
