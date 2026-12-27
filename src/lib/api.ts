const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

let token: string | null = null;
let saatSesiHabis: () => void = () => {};

export const aturToken = (t: string | null) => { token = t; };
export const aturSesiHabis = (fn: () => void) => { saatSesiHabis = fn; };

export async function api<T = any>(path: string, method = 'GET', body?: object): Promise<T> {
  const pembatal = new AbortController();
  const waktu = setTimeout(() => pembatal.abort(), 10000);
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      signal: pembatal.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Cek Wi-Fi, IP di .env, dan server backend.');
  } finally {
    clearTimeout(waktu);
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    if (res.status === 401 && token) saatSesiHabis();
    throw new Error(json?.message ?? `Server error (${res.status})`);
  }
  return json.data as T;
}
