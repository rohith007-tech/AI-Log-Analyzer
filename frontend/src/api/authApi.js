const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1/auth`;
import { setToken, clearToken, getAuthHeaders } from './authUtils';

export async function login(email, password) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setToken(data.access_token);
  return data;
}
export async function googleLogin(credential) {
  const res = await fetch(`${API_BASE}/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential })
  });

  const data = await res.json();

  if (!res.ok) throw new Error(data.error || 'Google login failed');

  setToken(data.access_token);
  return data;
}

export async function registerUser(email, name, password) {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, name, password })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
}

export async function fetchMe() {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('No token');
  const res = await fetch(`${API_BASE}/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch user');
  return data;
}

export async function logout() {
  try {
    const res = await fetch(`${API_BASE}/logout`, {
      method: 'POST',
      headers: { ...getAuthHeaders() }
    });
    if (!res.ok) {
      console.warn("Backend logout failed or token already invalid");
    }
  } catch (err) {
    console.error("Error during backend logout", err);
  } finally {
    clearToken();
  }
}
