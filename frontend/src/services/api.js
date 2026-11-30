import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const AUTH_FLOW_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/csrf', '/auth/logout'];
const authExpiredSubscribers = new Set();

function getCookieValue(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

function isAuthFlowRequest(url) {
  const path = url.split(/[?#]/, 1)[0].replace(/\/+$/, '');
  return AUTH_FLOW_ENDPOINTS.some((endpoint) => path === endpoint || path.endsWith(endpoint));
}

export function subscribeToAuthExpired(subscriber) {
  authExpiredSubscribers.add(subscriber);
  return () => authExpiredSubscribers.delete(subscriber);
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    const csrfToken = getCookieValue('wallpalette_csrf');
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url;
    if (error.response?.status === 401 && requestUrl && !isAuthFlowRequest(requestUrl)) {
      for (const subscriber of authExpiredSubscribers) {
        subscriber();
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Resolves a stored media URL so local development fallback paths (/uploads/...)
 * work both via Vite proxy and when VITE_API_BASE_URL points to a separate origin.
 */
export function resolveMediaUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('blob:') || url.startsWith('data:')) {
    return url;
  }
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    const origin = API_BASE_URL.replace(/\/api\/?$/, '');
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || err?.message || fallback;
}
