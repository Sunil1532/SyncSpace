import { resolveOrigins } from './origins.js';

export const { API_BASE_URL, SOCKET_URL } = resolveOrigins(import.meta.env, import.meta.env.PROD);
