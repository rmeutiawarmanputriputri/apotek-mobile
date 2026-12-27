import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { api, aturSesiHabis, aturToken } from './api';
import type { User } from './types';

const KUNCI = 'sesi_apotek';

// SecureStore tidak tersedia di web, jadi web memakai localStorage
const simpanan = {
  baca: async () =>
    Platform.OS === 'web' ? globalThis.localStorage?.getItem(KUNCI) ?? null : SecureStore.getItemAsync(KUNCI),
  tulis: async (v: string) =>
    Platform.OS === 'web' ? globalThis.localStorage?.setItem(KUNCI, v) : SecureStore.setItemAsync(KUNCI, v),
  hapus: async () =>
    Platform.OS === 'web' ? globalThis.localStorage?.removeItem(KUNCI) : SecureStore.deleteItemAsync(KUNCI),
};

type Auth = {
  user: User | null;
  siap: boolean;
  masuk: (email: string, password: string) => Promise<void>;
  keluar: () => Promise<void>;
};

const Konteks = createContext<Auth>(null!);
export const useAuth = () => useContext(Konteks);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [siap, setSiap] = useState(false);

  async function keluar() {
    aturToken(null);
    setUser(null);
    await simpanan.hapus();
  }

  useEffect(() => {
    aturSesiHabis(() => { keluar(); });
    simpanan.baca()
      .then((isi) => {
        if (!isi) return;
        const sesi = JSON.parse(isi);
        aturToken(sesi.token);
        setUser(sesi.user);
      })
      .catch(() => {})
      .finally(() => setSiap(true));
  }, []);

  async function masuk(email: string, password: string) {
    const sesi = await api<{ token: string; user: User }>('/api/auth/login', 'POST', { email, password });
    aturToken(sesi.token);
    await simpanan.tulis(JSON.stringify(sesi));
    setUser(sesi.user);
  }

  return <Konteks.Provider value={{ user, siap, masuk, keluar }}>{children}</Konteks.Provider>;
}
