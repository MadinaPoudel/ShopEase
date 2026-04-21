import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios.js";
import toast from "react-hot-toast";
import { useAuthStore } from "../../store/useAuthStore.js";

const placeholderDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "Just now";

export default function VendorMessages() {
  const currentVendor = useAuthStore((state) => state.user);
  const [active, setActive] = useState(null);
  const [body, setBody] = useState("");
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading: loadingConversations } = useQuery({
    queryKey: ["vendor-conversations"],
    queryFn: async () => {
      const { data } = await api.get("/conversations");
      return data;
    },
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery({
    queryKey: ["vendor-messages", active],
    enabled: !!active,
    queryFn: async () => {
      const { data } = await api.get("/messages", { params: { conversationId: active } });
      return data;
    },
  });

  const handleSend = async () => {
    if (!body.trim()) {
      toast.error("Type a message");
      return;
    }
    try {
      const conversation = conversations.find((item) => item._id === active);
      const receiverId = conversation?.participants?.find((id) => id !== currentVendor?._id) ?? "";
      await api.post("/messages", { conversationId: active, receiverId, text: body });
      setBody("");
      refetchMessages();
      queryClient.invalidateQueries(["vendor-conversations"]);
      toast.success("Message sent");
    } catch {
      toast.error("Could not send message");
    }
  };

  const activeConversation = conversations.find((conversation) => conversation._id === active);

  return (
    <section className="space-y-6">
      <h2 className="text-xl font-semibold text-charcoal">Messages</h2>
      <div className="grid gap-6 lg:grid-cols-[280px,1fr]">
        <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          {loadingConversations ? (
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-16 rounded-2xl bg-gray-100 animate-pulse" />
            ))
          ) : (
            conversations.map((conversation) => (
              <button
                key={conversation._id}
                onClick={() => setActive(conversation._id)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                  active === conversation._id ? "border-gold bg-gold/10" : "border-gray-200 hover:border-gold"
                }`}
              >
                <p className="text-sm font-semibold text-charcoal">{conversation.lastMessage ?? "New conversation"}</p>
                <p className="text-xs text-gray-400">{placeholderDate(conversation.updatedAt)}</p>
              </button>
            ))
          )}
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          {active ? (
            <>
              <div className="space-y-3 max-h-[420px] overflow-y-auto">
                {messages.map((message) => (
                  <div key={message._id} className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                      {message.senderId === currentVendor?._id ? "You" : "Customer"}
                    </p>
                    <p className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm text-charcoal">
                      {message.text}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                <textarea
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={3}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
                  placeholder="Write a message..."
                />
                <button
                  onClick={handleSend}
                  className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-500">Select a conversation to reply.</p>
          )}
        </div>
      </div>
    </section>
  );
}
