import { useState, useCallback, useRef, useEffect } from 'react';
import { triggerAnalysis, fetchAnalysis } from '../api/logApi';

export function useAnalysis() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const pollingRef = useRef(null);

  function stop_polling() {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }

  // Cleanup polling on unmount to prevent memory leaks
  useEffect(() => {
    return () => stop_polling();
  }, []);

  const startAnalysis = useCallback(async (batchId) => {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    stop_polling();

    try {
      const data = await triggerAnalysis(batchId);
      const analysisId = data.analysis_id;

      // Poll for result every 3 seconds
      pollingRef.current = setInterval(async () => {
        try {
          const result = await fetchAnalysis(analysisId);
          setAnalysis(result);

          if (result.status === 'SUCCESS' || result.status === 'FAILURE') {
            stop_polling();
            setLoading(false);
          }
        } catch (pollErr) {
          setError(pollErr.message);
          stop_polling();
          setLoading(false);
        }
      }, 3000);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const clearAnalysis = useCallback(() => {
    setAnalysis(null);
    setError(null);
    stop_polling();
  }, []);

  return { analysis, loading, error, startAnalysis, stopPolling: stop_polling, clearAnalysis };
}
