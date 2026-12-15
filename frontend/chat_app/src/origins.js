function normalize(url) {
  return url?.trim().replace(/\/+$/, '');
}

export function resolveOrigins(env, production) {
  const fallback = production
    ? 'https://chatverse-8ka6.onrender.com'
    : 'http://localhost:5001';
  const API_BASE_URL = normalize(env.VITE_API_URL) || fallback;
  const SOCKET_URL = normalize(env.VITE_SOCKET_URL) || API_BASE_URL;
  return { API_BASE_URL, SOCKET_URL };
}
