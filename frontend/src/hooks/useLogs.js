import { useState, useCallback } from 'react';
import { fetchLogs } from '../api/logApi';

export function useLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadLogs = useCallback(async (batchId) => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchLogs(batchId);
      setLogs(data.logs || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const clearLogs = useCallback(() => {
    setLogs([]);
    setError(null);
  }, []);

  return { logs, loading, error, loadLogs, clearLogs };
}
