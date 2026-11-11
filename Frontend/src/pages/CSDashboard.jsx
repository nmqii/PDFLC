import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/useAuth";

function CSDashboard() {
  const { user, role } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [profiles, setProfiles] = useState({});
  const [messageInput, setMessageInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [onlineCS, setOnlineCS] = useState([]);

  useEffect(() => {
    if (!user?.id || role !== "cs") {
      setOnlineCS([]);
      return;
    }

    let active = true;

    const channel = supabase.channel("cs-presence", {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    function updateOnlineCS() {
      if (!active) return;

      const presenceState = channel.presenceState();

      const members = Object.values(presenceState).flat();

      const uniqueCS = Array.from(
        new Map(
          members
            .filter((member) => member.role === "cs")
            .map((member) => [member.user_id, member]),
        ).values(),
      );

      setOnlineCS(uniqueCS);
    }

    async function startPresence() {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("nama")
        .eq("id", user.id)
        .single();

      if (error) {
        console.error("Gagal mengambil profil CS:", error.message);
      }

      channel
        .on("presence", { event: "sync" }, updateOnlineCS)
        .subscribe(async (status) => {
          if (status === "SUBSCRIBED" && active) {
            const { error: trackError } = await channel.track({
              user_id: user.id,
              nama: profile?.nama || "Customer Service",
              role: "cs",
              online_at: new Date().toISOString(),
            });

            if (trackError) {
              console.error("Gagal mengaktifkan Presence:", trackError.message);
            }
          }
        });
    }

    startPresence();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [user?.id, role]);

  const fetchConversations = useCallback(async () => {
    const { data, error } = await supabase
      .from("support_conversations")
      .select("id, user_id, status, assigned_cs_id, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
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

    const userIds = [...new Set(items.map((item) => item.user_id))];

    const [
      { data: profileData, error: profileError },
      { data: messageData, error: messageError },
    ] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, nama, nama_umkm, role")
        .in("id", userIds),
      supabase.from("support_messages").select("conversation_id, sender_id"),
    ]);

    if (profileError) {
      setError(`Gagal mengambil profil: ${profileError.message}`);
      return;
    }

    if (messageError) {
      setError(`Gagal mengambil pesan: ${messageError.message}`);
      return;
    }

    const profileMap = {};

    (profileData ?? []).forEach((profile) => {
      profileMap[profile.id] = profile;
    });

    const userProfiles = (profileData ?? []).filter(
      (profile) => profile.role === "user",
    );

    const validUserIds = new Set(userProfiles.map((profile) => profile.id));

    const conversationsWithMessages = new Set(
      (messageData ?? [])
        .filter((message) =>
          validUserIds.has(
            items.find((item) => item.id === message.conversation_id)?.user_id,
          ),
        )
        .map((message) => message.conversation_id),
    );

    const filteredConversations = items.filter(
      (conversation) =>
        validUserIds.has(conversation.user_id) &&
        conversationsWithMessages.has(conversation.id),
    );

    setConversations(filteredConversations);
    setProfiles(profileMap);

    setSelectedConversation((current) => {
      if (!current) return null;

      return (
        filteredConversations.find((item) => item.id === current.id) ?? null
      );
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

    const channel = supabase
      .channel("cs-conversations-list")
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
      supabase.removeChannel(channel);
    };
  }, [fetchConversations]);

  useEffect(() => {
    if (!selectedConversation) {
      return;
    }

    let active = true;

    async function loadMessages() {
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

    const channel = supabase
      .channel(`cs-messages-${selectedConversation.id}`)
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
      supabase.removeChannel(channel);
    };
  }, [selectedConversation, fetchMessages]);

  async function handleSendMessage(event) {
    event.preventDefault();

    const body = messageInput.trim();

    if (!body || !selectedConversation || !user || sending) {
      return;
    }

    if (selectedConversation.status !== "open") {
      setError("Percakapan ini sudah selesai dan tidak bisa dibalas.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const { error: insertError } = await supabase
        .from("support_messages")
        .insert({
          conversation_id: selectedConversation.id,
          sender_id: user.id,
          body,
        });

      if (insertError) {
        setError(insertError.message);
        return;
      }

      setMessageInput("");

      const { data, error: fetchError } = await fetchMessages(
        selectedConversation.id,
      );

      if (fetchError) {
        setError(fetchError.message);
      } else {
        setMessages(data ?? []);
      }
    } catch (error) {
      setError(error.message || "Gagal mengirim pesan.");
    } finally {
      setSending(false);
    }
  }

  async function handleCloseConversation() {
    if (!selectedConversation) return;

    const { error } = await supabase
      .from("support_conversations")
      .update({ status: "closed" })
      .eq("id", selectedConversation.id);

    if (error) {
      setError(error.message);
      return;
    }

    const updatedConversation = {
      ...selectedConversation,
      status: "closed",
    };

    setSelectedConversation(updatedConversation);
    await fetchConversations();
  }

  const openCount = conversations.filter(
    (item) => item.status === "open",
  ).length;

  const closedCount = conversations.filter(
    (item) => item.status === "closed",
  ).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Dashboard Customer Service
        </h1>

        <p className="mt-2 text-sm text-gray-600">
          Kelola percakapan dan bantu pengguna PD FLC.
        </p>

        <div className="mt-4 rounded-xl border-2 border-green-300 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">CS Sedang Online</h2>

            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              {onlineCS.length} Online
            </span>
          </div>

          {onlineCS.length === 0 ? (
            <p className="mt-3 text-sm text-gray-500">
              Belum ada CS yang online.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {onlineCS.map((cs) => (
                <div
                  key={cs.user_id}
                  className="flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-sm text-gray-700"
                >
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  {cs.nama}
                  {cs.user_id === user?.id && (
                    <span className="text-xs text-gray-400">(Anda)</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
          <p className="text-sm text-gray-500">Total Percakapan</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {conversations.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
          <p className="text-sm text-gray-500">Percakapan Terbuka</p>
          <p className="mt-2 text-2xl font-bold text-blue-700">{openCount}</p>
        </div>

        <div className="rounded-xl border border-gray-300 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-md">
          <p className="text-sm text-gray-500">Percakapan Selesai</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {closedCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid min-h-[520px] grid-cols-1 overflow-hidden rounded-2xl border-2 border-slate-400 bg-white shadow-md md:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="border-b-2 border-slate-400 bg-slate-50 md:border-b-0 md:border-r-2">
          <div className="border-b border-gray-200 px-4 py-4">
            <h2 className="font-semibold text-gray-900">Daftar Percakapan</h2>
            <p className="mt-1 text-xs text-gray-500">
              Pilih percakapan untuk membaca pesan.
            </p>
          </div>

          {loading ? (
            <p className="p-4 text-sm text-gray-500">Memuat percakapan...</p>
          ) : conversations.length === 0 ? (
            <p className="p-4 text-sm text-gray-500">Belum ada percakapan.</p>
          ) : (
            <div className="max-h-[520px] overflow-y-auto">
              {conversations.map((conversation) => {
                const profile = profiles[conversation.user_id];
                const active = selectedConversation?.id === conversation.id;

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => {
                      if (selectedConversation?.id === conversation.id) {
                        return;
                      }

                      setError("");
                      setMessages([]);
                      setLoadingMessages(true);
                      setSelectedConversation(conversation);
                    }}
                    className={`w-full border-b border-gray-100 p-4 text-left transition ${
                      active ? "bg-blue-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {profile?.nama || "Pengguna"}
                      </p>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                          conversation.status === "open"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {conversation.status === "open" ? "Terbuka" : "Selesai"}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-gray-500">
                      {profile?.nama_umkm || "Pengguna PD FLC"}
                    </p>

                    <p className="mt-2 text-xs text-gray-400">
                      {new Date(conversation.created_at).toLocaleString(
                        "id-ID",
                      )}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        <section className="flex min-h-[520px] min-w-0 flex-col bg-white">
          {!selectedConversation ? (
            <div className="flex flex-1 items-center justify-center p-6 text-center">
              <div>
                <p className="font-semibold text-gray-700">Pilih percakapan</p>
                <p className="mt-2 text-sm text-gray-500">
                  Riwayat pesan akan tampil di sini.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-4 py-4">
                <div className="min-w-0">
                  <h2 className="truncate font-semibold text-gray-900">
                    {profiles[selectedConversation.user_id]?.nama || "Pengguna"}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    {profiles[selectedConversation.user_id]?.nama_umkm ||
                      "Pengguna PD FLC"}
                  </p>
                </div>

                {selectedConversation.status === "open" && (
                  <button
                    type="button"
                    onClick={handleCloseConversation}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    Selesaikan Chat
                  </button>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto border-y-2 border-slate-300 bg-slate-100 p-4">
                {loadingMessages ? (
                  <p className="text-sm text-gray-500">Memuat pesan...</p>
                ) : messages.length === 0 ? (
                  <p className="text-center text-sm text-gray-500">
                    Belum ada pesan di percakapan ini.
                  </p>
                ) : (
                  messages.map((message) => {
                    const isCS = message.sender_id === user?.id;

                    return (
                      <div
                        key={message.id}
                        className={`flex ${
                          isCS ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                            isCS
                              ? "bg-primary text-white"
                              : "border border-gray-200 bg-white text-gray-800"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-sm">
                            {message.body}
                          </p>

                          <p
                            className={`mt-2 text-[10px] ${
                              isCS ? "text-blue-100" : "text-gray-400"
                            }`}
                          >
                            {new Date(message.created_at).toLocaleTimeString(
                              "id-ID",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              },
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSendMessage}
                className="flex gap-2 border-t border-gray-200 bg-white p-3"
              >
                <input
                  type="text"
                  value={messageInput}
                  onChange={(event) => setMessageInput(event.target.value)}
                  placeholder={
                    selectedConversation.status === "open"
                      ? "Tulis balasan..."
                      : "Percakapan sudah selesai"
                  }
                  disabled={sending || selectedConversation.status !== "open"}
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary-light disabled:bg-gray-100"
                />

                <button
                  type="submit"
                  disabled={
                    sending ||
                    !messageInput.trim() ||
                    selectedConversation.status !== "open"
                  }
                  className="rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-gray-900 transition hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {sending ? "Mengirim..." : "Kirim"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
export default CSDashboard;
