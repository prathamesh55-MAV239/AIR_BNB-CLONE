"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { MessageSquare, Send, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { useApp } from "@/components/AppProvider";
import { apiRequest } from "@/lib/api";
import { cn, formatFullDate } from "@/lib/format";
import type { ChatMessage, MessageThread } from "@/lib/types";

function MessagesContent() {
  const { user, authLoading, openAuthModal, showToast } = useApp();
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [activeThread, setActiveThread] = useState<MessageThread | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);

  const loadThreads = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await apiRequest<MessageThread[]>("/messages/threads");
      setThreads(data);
      if (data.length > 0 && !activeThread) setActiveThread(data[0]);
    } finally {
      setLoading(false);
    }
  }, [user, activeThread]);

  useEffect(() => {
    if (!authLoading) loadThreads();
  }, [authLoading, loadThreads]);

  useEffect(() => {
    if (!activeThread) return;
    apiRequest<ChatMessage[]>(`/messages/threads/${encodeURIComponent(activeThread.threadKey)}`)
      .then(({ data }) => setMessages(data))
      .catch(() => {});
  }, [activeThread]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activeThread || !draft.trim()) return;
    try {
      const { data } = await apiRequest<ChatMessage>("/messages", {
        method: "POST",
        body: JSON.stringify({
          listingId: activeThread.listing.id,
          receiverId: activeThread.otherUser.id,
          body: draft.trim(),
        }),
      });
      setMessages((prev) => [...prev, data]);
      setDraft("");
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <div className="h-screen flex flex-col bg-white overflow-hidden">
      <Header compact />
      <main className="flex-1 flex overflow-hidden border-t border-[#EBEBEB]">
        {!user && !authLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <MessageSquare className="h-10 w-10 text-[#717171]" />
            <h1 className="text-xl font-bold">Log in to access your inbox</h1>
            <button onClick={() => openAuthModal("login")} className="btn-airbnb rounded-xl px-6 py-3 text-sm font-semibold">
              Log in
            </button>
          </div>
        ) : loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-[#FF385C]" />
          </div>
        ) : (
          <>
            {/* Thread Sidebar */}
            <aside className="w-full sm:w-[340px] border-r border-[#EBEBEB] overflow-y-auto shrink-0">
              <div className="p-5 border-b border-[#EBEBEB]">
                <h1 className="text-xl font-bold">Messages</h1>
              </div>
              {threads.length === 0 ? (
                <p className="p-6 text-sm text-[#717171]">
                  No messages yet. Click &quot;Message Host&quot; on any listing to start a conversation.
                </p>
              ) : (
                <div>
                  {threads.map((t) => (
                    <button
                      key={t.threadKey}
                      onClick={() => setActiveThread(t)}
                      className={cn(
                        "w-full flex items-start gap-3 p-4 text-left border-b border-[#F2F2F2] hover:bg-[#F7F7F7] transition",
                        activeThread?.threadKey === t.threadKey && "bg-[#F7F7F7]"
                      )}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#222222] text-sm font-bold text-white">
                        {t.otherUser.fullName.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between items-center">
                          <p className="text-sm font-semibold truncate">{t.otherUser.fullName}</p>
                          <span className="text-[11px] text-[#717171]">
                            {formatFullDate(t.lastMessage.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs text-[#717171] truncate">{t.listing.title}</p>
                        <p className="text-xs text-[#222222] truncate mt-0.5">{t.lastMessage.body}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </aside>

            {/* Active Conversation */}
            <section className="hidden sm:flex flex-1 flex-col bg-[#FAFAFA]">
              {activeThread ? (
                <>
                  <div className="flex items-center gap-3 border-b border-[#EBEBEB] bg-white px-6 py-4">
                    <img
                      src={activeThread.listing.images?.[0]?.imageUrl || "/images/udaipur_lake.jpg"}
                      alt=""
                      className="h-11 w-14 rounded-lg object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold">{activeThread.otherUser.fullName}</p>
                      <p className="text-xs text-[#717171]">{activeThread.listing.title} · {activeThread.listing.city}</p>
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 space-y-3">
                    {messages.map((m) => {
                      const mine = m.senderId === user?.id;
                      return (
                        <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                          <div
                            className={cn(
                              "max-w-[70%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                              mine ? "bg-[#222222] text-white" : "bg-white border border-[#EBEBEB] text-[#222222]"
                            )}
                          >
                            <p>{m.body}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <form onSubmit={handleSend} className="border-t border-[#EBEBEB] bg-white p-4 flex gap-3">
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 rounded-full border border-[#DDDDDD] px-5 py-3 text-sm focus:border-[#222222] focus:outline-none"
                    />
                    <button type="submit" className="btn-airbnb flex h-11 w-11 items-center justify-center rounded-full">
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-sm text-[#717171]">
                  Select a conversation to view messages
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-white" />}>
      <MessagesContent />
    </Suspense>
  );
}
