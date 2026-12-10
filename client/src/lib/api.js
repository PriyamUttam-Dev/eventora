import axios from 'axios';

const API_ORIGIN = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || '';

/** One axios instance for the whole app. withCredentials sends the httpOnly session cookie. */
export const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
});

/** Human-readable message from any API/network error. */
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your connection.';
  return err?.message || fallback;
}

/** Field-level errors from the server ({ fieldKey: message }), used to highlight inputs. */
export function getFieldErrors(err) {
  return err?.response?.data?.errors || {};
}

/** Uploaded files are stored as "/uploads/x.jpg"; prefix the API origin when it differs. */
export function assetUrl(url) {
  if (!url) return '';
  return url.startsWith('/uploads/') ? `${API_ORIGIN}${url}` : url;
}

export async function uploadImage(file) {
  const fd = new FormData();
  fd.append('file', file);
  const { data } = await api.post('/uploads', fd);
  return data.url;
}

export const publicEventUrl = (slug) => `${window.location.origin}/event/${slug}`;
export const apiUrl = (path) => `${API_ORIGIN}/api${path}`;
