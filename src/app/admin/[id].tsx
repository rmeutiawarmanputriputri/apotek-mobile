import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import type { Produk } from '../../lib/types';
import { beriTahu, Halaman, Input, Muncul, pesanError, Tombol, u } from '../../lib/ui';

export default function FormObat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const baru = id === 'baru';
  const [form, setForm] = useState({ namaProduk: '', harga: '', stok: '', keterangan: '' });
  const [proses, setProses] = useState(!baru);

  useEffect(() => {
    if (baru) return;
    api<Produk>(`/api/products/${id}`)
      .then((p) => {
        setForm({ namaProduk: p.namaProduk, harga: String(p.harga), stok: String(p.stok), keterangan: p.keterangan });
        setProses(false);
      })
      .catch((e) => beriTahu(pesanError(e)));
  }, [id, baru]);

  if (user?.role !== 'ADMIN') return <Redirect href="/" />;

  const isi = (kunci: keyof typeof form) => (v: string) => setForm((lama) => ({ ...lama, [kunci]: v }));

  async function simpan() {
    setProses(true);
    try {
      await api(baru ? '/api/products' : `/api/products/${id}`, baru ? 'POST' : 'PUT', {
        ...form, harga: Number(form.harga), stok: Number(form.stok),
      });
      router.replace('/admin');
    } catch (e) {
      beriTahu(pesanError(e));
      setProses(false);
    }
  }

  return (
    <Halaman kembali judul={baru ? 'Tambah Obat' : 'Ubah Obat'} sub="Admin Apotek">
      <Muncul style={u.kartu}>
        <Input label="Nama obat" value={form.namaProduk} onChangeText={isi('namaProduk')} />
        <Input label="Harga (Rp)" value={form.harga} onChangeText={isi('harga')} keyboardType="number-pad" />
        <Input label="Stok" value={form.stok} onChangeText={isi('stok')} keyboardType="number-pad" />
        <Input label="Keterangan" value={form.keterangan} onChangeText={isi('keterangan')} />
        <Tombol judul="Simpan obat" onPress={simpan}
          mati={proses || !form.namaProduk.trim() || !form.harga || !form.stok} />
      </Muncul>
    </Halaman>
  );
}
