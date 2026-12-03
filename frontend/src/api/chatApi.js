const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`;
import { getAuthHeaders } from './authUtils';

/**
 * Stream a chat message using fetch + ReadableStream.
 *
 * @param {string}   batchId   - The log batch to query against
 * @param {string}   message   - The user's question
 * @param {function} onToken   - Called with each text token as it arrives
 * @param {function} onDone    - Called when the stream finishes
 * @param {function} onError   - Called with an error string if something goes wrong
 * @returns {function} abort   - Call to cancel the in-flight stream
 */
export function streamChatMessage(batchId, message, onToken, onDone, onError) {
  const controller = new AbortController();

  (async () => {
    try {
      const response = await fetch(`${API_BASE}/chat/${batchId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ message }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        onError(err.error || 'Chat request failed');
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // SSE events are separated by \n\n
        const parts = buffer.split('\n\n');
        buffer = parts.pop(); // keep the incomplete trailing chunk

        for (const part of parts) {
          const line = part.replace(/^data:\s*/, '').trim();
          if (!line) continue;

          try {
            const event = JSON.parse(line);
            if (event.error) { onError(event.error); return; }
            if (event.done)  { onDone(); return; }
            if (event.token) { onToken(event.token); }
          } catch {
            // ignore malformed SSE lines
          }
        }
      }

      onDone();
    } catch (err) {
      if (err.name !== 'AbortError') {
        onError(err.message || 'Stream error');
      }
    }
  })();

  return () => controller.abort();
}

/**
 * Fetch the full chat history for a batch.
 */
export async function fetchChatHistory(batchId) {
  const response = await fetch(`${API_BASE}/chat/${batchId}/history`, {
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch chat history');
  }
  return response.json(); // { messages: [...] }
}
