/**
 * Centralized API Configuration
 * Supports both VITE_ and NEXT_PUBLIC_ environment variables with fallback to Render backend in production.
 */
const getApiBaseUrl = () => {
  const envUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.NEXT_PUBLIC_API_URL) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_BACKEND_URL) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.NEXT_PUBLIC_BACKEND_URL) ||
    (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) ||
    (typeof process !== 'undefined' && process.env?.VITE_API_URL);

  if (envUrl && typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  // If running in browser and NOT on localhost, default to the live Render backend
  if (typeof window !== 'undefined' && window.location) {
    const isLocal =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname.startsWith('192.168.');
    if (!isLocal) {
      return 'https://nexio-hub.onrender.com';
    }
  }

  return 'http://localhost:5000';
};

export const API_BASE_URL = getApiBaseUrl();
export const API_URL = `${API_BASE_URL}/hub`;
export const API_SKILLS_URL = `${API_BASE_URL}/skills`;
export const API_EDITING_URL = `${API_BASE_URL}/editing`;
export const API_AI_TOOLS_URL = `${API_BASE_URL}/api/ai-tools`;

/**
 * Get the stored JWT token for authenticated API requests.
 */
export function getAuthToken() {
  try {
    const stored = localStorage.getItem('nexio_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
        localStorage.removeItem('nexio_auth');
        return null;
      }
      return parsed.token || null;
    }
  } catch {
    // Ignore parse errors
  }
  return null;
}

/**
 * Returns headers object with Authorization bearer token if available.
 * Use this for all POST/PUT/DELETE fetch calls.
 */
export function authHeaders(extraHeaders = {}) {
  const headers = { 'Content-Type': 'application/json', ...extraHeaders };
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export default {
  BASE_URL: API_BASE_URL,
  API_URL,
  API_SKILLS_URL,
  API_EDITING_URL,
  API_AI_TOOLS_URL,
};
