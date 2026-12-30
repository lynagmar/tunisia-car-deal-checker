export const API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

const WAITS = [0, 2000, 3000, 5000, 8000, 10000, 12000, 15000, 15000, 15000];

export async function apiFetch(path, options, onWaking) {
  let last;
  for (let i = 0; i < WAITS.length; i++) {
    if (WAITS[i]) await new Promise((r) => setTimeout(r, WAITS[i]));
    try {
      const r = await fetch(`${API}${path}`, options);
      if (r.status < 500) return r;
      last = new Error(`server ${r.status}`);
    } catch (e) {
      last = e;
    }
    if (i === 0 && onWaking) onWaking(true);
  }
  throw last;
}