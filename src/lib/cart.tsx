import { createContext, ReactNode, useContext, useState } from 'react';
import type { Produk } from './types';

export type Item = { produk: Produk; qty: number };
type Keranjang = {
  items: Item[];
  jumlah: number;
  ubah: (produk: Produk, qty: number) => void;
  kosongkan: () => void;
};

const Konteks = createContext<Keranjang>(null!);
export const useKeranjang = () => useContext(Konteks);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);

  // qty dibatasi stok; qty 0 berarti dihapus dari keranjang
  function ubah(produk: Produk, qty: number) {
    const baru = Math.min(qty, produk.stok);
    setItems((lama) => {
      if (baru <= 0) return lama.filter((i) => i.produk.id !== produk.id);
      if (!lama.some((i) => i.produk.id === produk.id)) return [...lama, { produk, qty: baru }];
      return lama.map((i) => (i.produk.id === produk.id ? { produk, qty: baru } : i));
    });
  }

  const jumlah = items.reduce((total, i) => total + i.qty, 0);

  return (
    <Konteks.Provider value={{ items, jumlah, ubah, kosongkan: () => setItems([]) }}>
      {children}
    </Konteks.Provider>
  );
}
