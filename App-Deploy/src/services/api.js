const API_URL = import.meta.env.VITE_API_URL || '';

export function getToken() {
  return localStorage.getItem('fleettrack_token');
}

export async function api(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || 'Erro inesperado.');
  }

  return data;
}

export function socketUrl() {
  const token = getToken();
  const base = API_URL || window.location.origin;
  const url = new URL('/api/socket', base);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  url.searchParams.set('token', token);
  return url.toString();
}
