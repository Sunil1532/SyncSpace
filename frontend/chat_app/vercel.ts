import { resolveOrigins } from './src/origins.js';

const { API_BASE_URL } = resolveOrigins(process.env, true);

export const config = {
  rewrites: [
    { source: '/api/(.*)', destination: `${API_BASE_URL}/api/$1` },
  ],
};
