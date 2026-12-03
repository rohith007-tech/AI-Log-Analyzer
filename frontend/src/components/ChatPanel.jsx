import { useState, useRef, useEffect } from "react";
import { HiOutlineChatBubbleLeftRight, HiPaperAirplane } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useChat } from "../hooks/useChat";

const API_BASE = "/api/v1";
import { getAuthHeaders } from "../api/authUtils";

async function checkReady(batchId) {
  try {
    const r = await fetch(`${API_BASE}/chat/${batchId}/ready`, {
      headers: { ...getAuthHeaders() }
    });
    const data = await r.json();
    return data;
  } catch {
    return { ready: false, chunks: 0 };
  }
}

function ChatMessage({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "bg-blue-600 text-white"
            : "border border-zinc-800 bg-zinc-900 text-zinc-300"
        }`}
      >
        <span className="whitespace-pre-wrap wrap-break-word">{msg.content}</span>
        {msg.streaming && (
          <span className="ml-1 inline-block h-3.5 w-0.5 animate-pulse bg-zinc-400" />
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  const suggestions = [
    "What errors occurred most frequently?",
    "Are there any critical issues?",
    "Summarise the warnings from this log.",
  ];
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <HiOutlineChatBubbleLeftRight className="mb-3 h-8 w-8 text-zinc-700" />
      <p className="text-sm font-medium text-zinc-500">Ask anything about your logs</p>
      <p className="mt-1 text-xs text-zinc-700">Try one of these:</p>
      <ul className="mt-3 space-y-1.5">
        {suggestions.map((s) => (
          <li key={s} className="text-xs italic text-zinc-600">"{s}"</li>
        ))}
      </ul>
    </div>
  );
}

function IndexingState({ chunks }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <AiOutlineLoading3Quarters className="mb-3 h-6 w-6 animate-spin text-blue-500" />
      <p className="text-sm font-medium text-zinc-400">
        {chunks > 0 ? `Indexed ${chunks} chunks — ready!` : "Indexing log embeddings…"}
      </p>
      <p className="mt-1 text-xs text-zinc-600">
        This takes a few seconds. The panel will unlock automatically.
      </p>
    </div>
  );
}

function ChatPanel({ batchId }) {
  const { messages, streaming, error, sendMessage } = useChat(batchId);
  const [input, setInput] = useState("");
  const [ready, setReady] = useState(false);
  const [indexedChunks, setIndexedChunks] = useState(0);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const pollRef = useRef(null);

  // Poll /ready until embeddings are indexed
  useEffect(() => {
    if (!batchId) return;

    async function poll() {
      const { ready: isReady, chunks } = await checkReady(batchId);
      setIndexedChunks(chunks);
      if (isReady) {
        setReady(true);
        clearInterval(pollRef.current);
      }
    }

    poll();
    pollRef.current = setInterval(poll, 2500);
    return () => clearInterval(pollRef.current);
  }, [batchId]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSubmit(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || streaming || !ready) return;
    setInput("");
    sendMessage(text);
    inputRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      handleSubmit(e);
    }
  }

  return (
    <div
      className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50"
      id="chat-panel"
    >
      {/* ── Header ── */}
      <div className="flex items-center gap-2 border-b border-zinc-800 px-5 py-3">
        <HiOutlineChatBubbleLeftRight className="h-4 w-4 text-zinc-600" />
        <h3 className="text-sm font-medium text-zinc-300">Chat with your logs</h3>
        <div className="ml-auto flex items-center gap-2">
          {streaming && (
            <span className="flex items-center gap-1.5 text-xs text-blue-400">
              <AiOutlineLoading3Quarters className="h-3 w-3 animate-spin" />
              Thinking…
            </span>
          )}
          {ready && !streaming && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {indexedChunks} chunks indexed
            </span>
          )}
        </div>
      </div>

      {/* ── Messages / State ── */}
      <div
        className="custom-scroll flex flex-col gap-3 overflow-y-auto p-4"
        style={{ minHeight: "280px", maxHeight: "420px" }}
      >
        {!ready ? (
          <IndexingState chunks={indexedChunks} />
        ) : messages.length === 0 ? (
          <EmptyState />
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id} msg={msg} />)
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="border-t border-red-500/20 bg-red-500/10 px-4 py-2 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* ── Input ── */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 border-t border-zinc-800 px-4 py-3"
      >
        <textarea
          ref={inputRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={streaming || !ready}
          placeholder={
            ready
              ? "Ask about your logs… (Enter to send)"
              : "Indexing embeddings, please wait…"
          }
          className="custom-scroll flex-1 resize-none rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-600 disabled:opacity-40"
          style={{ maxHeight: "120px", overflowY: "auto" }}
          id="chat-input"
        />
        <button
          type="submit"
          disabled={!input.trim() || streaming || !ready}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
          id="chat-send-btn"
        >
          <HiPaperAirplane className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

export default ChatPanel;
