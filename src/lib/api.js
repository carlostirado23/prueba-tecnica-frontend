// Si la variable viene sin protocolo ("mi-api.vercel.app"), el navegador la trataría como
// una ruta relativa del propio frontend; se le antepone https:// (http:// para localhost).
function resolveApiUrl(raw) {
  const value = (raw || 'http://localhost:4000').trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(value)) return value;
  return `${/^(localhost|127\.0\.0\.1)(:|$)/.test(value) ? 'http' : 'https'}://${value}`;
}

const API_URL = resolveApiUrl(import.meta.env.VITE_API_URL);

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Cliente HTTP de la API. Devuelve el JSON de la respuesta o lanza ApiError
 * con el mensaje que envía el backend en `{ error }`.
 */
export async function api(path, { method = 'GET', body, token, adminKey } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (adminKey) headers['x-admin-key'] = adminKey;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'No pudimos conectar con el servidor. Revisa tu conexión e intenta de nuevo.');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, data?.error || data?.message || `El servidor respondió con un error (${res.status}).`);
  }
  // Una respuesta 200 que no es JSON no viene de la API (p. ej. VITE_API_URL mal configurada).
  if (data === null) {
    throw new ApiError(0, 'La respuesta no proviene de la API. Revisa la variable VITE_API_URL.');
  }
  return data;
}

/** Dispara la descarga del navegador a partir de una URL firmada. */
export function triggerDownload(url) {
  const a = document.createElement('a');
  a.href = url;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
