const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`;
import { getAuthHeaders } from './authUtils';

export async function uploadLogFile(file) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/logs/upload`, {
    method: 'POST',
    headers: { ...getAuthHeaders() },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Upload failed');
  }

  return response.json();
}

export async function fetchLogs(batchId) {
  const response = await fetch(`${API_BASE}/logs/${batchId}`, {
    headers: { ...getAuthHeaders() }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to fetch logs');
  }

  return response.json();
}

export async function triggerAnalysis(batchId) {
  const response = await fetch(`${API_BASE}/analysis/analyze/${batchId}`, {
    method: 'POST',
    headers: { ...getAuthHeaders() }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to trigger analysis');
  }

  return response.json();
}

export async function fetchAnalysis(analysisId) {
  const response = await fetch(`${API_BASE}/analysis/${analysisId}`, {
    headers: { ...getAuthHeaders() }
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error || 'Failed to fetch analysis');
  }

  return response.json();
}

export async function fetchUserHistory() {
  const response = await fetch(`${API_BASE}/logs/history`, {
    headers: { ...getAuthHeaders() }
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to fetch history');
  }

  return response.json();
}
