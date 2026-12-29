import * as SecureStore from "expo-secure-store";

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:5000";
const TOKEN_KEY = "apotek_auth_token";

let cachedToken: string | null = null;
let onSessionExpired: (() => void | Promise<void>) | null = null;

export function aturSesiHabis(
  handler: (() => void | Promise<void>) | null,
): void {
  onSessionExpired = handler;
}

export async function getToken(): Promise<string | null> {
  if (cachedToken) return cachedToken;
  try {
    cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);
    return cachedToken;
  } catch {
    return null;
  }
}

export const ambilToken = getToken;

export async function setToken(token: string | null): Promise<void> {
  cachedToken = token;
  try {
    if (token) {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  } catch {
    // Abaikan jika penyimpanan aman tidak tersedia
  }
}

export const aturToken = setToken;

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = true, headers, ...rest } = options;
  const token = auth ? await getToken() : null;

  const res = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers ?? {}),
    },
  });

  const text = await res.text();
  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (res.status === 401 && auth && onSessionExpired) {
    await onSessionExpired();
  }

  if (!res.ok) {
    throw new Error(json?.message || `Permintaan gagal (${res.status})`);
  }

  return (json?.data !== undefined ? json.data : json) as T;
}

export async function api<T = any>(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
  auth = true,
): Promise<T> {
  return apiRequest<T>(path, {
    method,
    auth,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export function isValidNomorHp(nomor: string): boolean {
  const trimmed = nomor.trim();
  return (
    /^(08|\+62)[0-9]{8,13}$/.test(trimmed) &&
    trimmed.length >= 10 &&
    trimmed.length <= 15
  );
}
