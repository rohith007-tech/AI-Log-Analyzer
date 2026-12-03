import { useState, useEffect, useRef, useCallback } from 'react';
import { streamChatMessage, fetchChatHistory } from '../api/chatApi';

/**
 * useChat — manages chat message state and streaming for a given batch.
 *
 * @param {string} batchId
 */
export function useChat(batchId) {
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  // Load history when batchId becomes available
  useEffect(() => {
    if (!batchId) return;
    fetchChatHistory(batchId)
      .then(data => setMessages(data.messages || []))
      .catch(() => {}); // non-fatal — start fresh if history unavailable
  }, [batchId]);

  // Abort any in-flight stream on unmount
  useEffect(() => {
    return () => { abortRef.current?.(); };
  }, []);

  const sendMessage = useCallback((text) => {
    if (!text.trim() || streaming) return;

    setError(null);

    // Append the user message immediately
    const userMsg = { role: 'user', content: text, id: Date.now() };
    setMessages(prev => [...prev, userMsg]);

    // Placeholder for the streaming assistant reply
    const assistantId = Date.now() + 1;
    setMessages(prev => [...prev, { role: 'assistant', content: '', id: assistantId, streaming: true }]);
    setStreaming(true);

    abortRef.current = streamChatMessage(
      batchId,
      text,
      // onToken — append each arriving token to the placeholder
      (token) => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId ? { ...m, content: m.content + token } : m
          )
        );
      },
      // onDone — mark the message as complete
      () => {
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantId ? { ...m, streaming: false } : m
          )
        );
        setStreaming(false);
      },
      // onError
      (err) => {
        setError(err);
        setMessages(prev => prev.filter(m => m.id !== assistantId));
        setStreaming(false);
      }
    );
  }, [batchId, streaming]);

  return { messages, streaming, error, sendMessage };
}
