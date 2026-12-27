import { router } from 'expo-router';
import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { api } from '../lib/api';
import { GambarObat, Pilo } from '../lib/art';
import { useAuth } from '../lib/auth';
import { useKeranjang } from '../lib/cart';
import { c } from '../lib/theme';
import { kalimat, kode, Pesanan, posisi, Produk, rupiah, rute, selesai } from '../lib/types';
import { Halaman, Ikon, Input, Kosong, Muncul, NavBawah, Sentuh, Tombol, u, useData } from '../lib/ui';

function sapaan() {
  const jam = new Date().getHours();
  return jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam';
}

export default function Beranda() {
  const { user } = useAuth();
  const { items, jumlah, ubah } = useKeranjang();
  const { width } = useWindowDimensions();
  const [cari, setCari] = useState('');
  const obat = useData(() => api<Produk[]>(`/api/products?search=${encodeURIComponent(cari)}`), cari);
  const pesanan = useData(
    async () => (user?.role === 'USER' ? api<Pesanan[]>('/api/orders/my-orders') : []), String(user?.id), 8000,
  );
  const aktif = pesanan.data?.find((p) => !selesai(p.status));
  const belanja = user?.role === 'USER' || user?.role === 'KASIR';
  const total = items.reduce((t, i) => t + i.produk.harga * i.qty, 0);
  const lebar = (width - 44) / 2;

  return (
    <Halaman judul={user ? user.nama : 'Cari obatmu'} sub={sapaan()}
      muatUlang={() => Promise.all([obat.muat(), pesanan.muat()])}
      kanan={!user ? <View style={{ width: 90 }}><Tombol judul="Masuk" jenis="putih" onPress={() => router.push('/')} /></View>
        : <Pilo size={64} lambai />}
      header={<View style={{ marginTop: 14 }}>
        <Input ikon="search" value={cari} onChangeText={setCari} placeholder="Cari obat atau vitamin..." />
      </View>}
      bawah={<>
        {belanja && jumlah > 0 && (
          <Animated.View entering={SlideInDown}>
            <Tombol ikon="bag-handle" judul={`${jumlah} item - ${rupiah(total)}  ·  Lihat keranjang`}
              onPress={() => router.push('/keranjang')} />
          </Animated.View>
        )}
        {user?.role === 'USER' ? <NavBawah aktif="produk" />
          : !user ? null : <Tombol judul="Kembali ke pesanan" jenis="garis" onPress={() => router.replace('/pesanan')} />}
      </>}>

      {aktif && (
        <Muncul>
          <Sentuh style={u.kartu}
            onPress={() => router.push({ pathname: '/pesanan/[id]', params: { id: String(aktif.id) } })}>
            <View style={u.antara}>
              <Text style={u.harga}>Pesanan aktif</Text>
              <Text style={u.teks}>{kode(aktif)}</Text>
            </View>
            <Text style={u.nama}>{kalimat[aktif.status]}</Text>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              {rute(aktif).map((r, i) => (
                <View key={r.status} style={{ flex: 1, height: 8, borderRadius: 8, backgroundColor: i <= posisi(aktif) ? c.utama : c.kabut }} />
              ))}
            </View>
          </Sentuh>
        </Muncul>
      )}

      <Text style={u.nama}>Obat dan vitamin</Text>
      {!!obat.galat && (
        <Kosong judul="Belum tersambung" teks={obat.galat}>
          <Tombol judul="Coba lagi" onPress={obat.muat} />
        </Kosong>
      )}
      {!obat.data && !obat.galat && <Kosong judul="Pilo sedang mengambil obat..." />}
      {obat.data?.length === 0 && <Kosong judul="Obat tidak ditemukan" teks="Coba kata kunci lain." />}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {obat.data?.map((p, i) => {
          const qty = items.find((x) => x.produk.id === p.id)?.qty ?? 0;
          return (
            <Muncul key={p.id} urut={i} style={{ width: lebar }}>
              <Sentuh style={[u.kartu, { padding: 10, opacity: p.stok ? 1 : 0.55 }]}
                onPress={() => router.push({ pathname: '/product/[id]', params: { id: String(p.id) } })}>
                <View style={{ backgroundColor: c.kabut, borderRadius: 14, alignItems: 'center', paddingVertical: 8 }}>
                  <GambarObat nama={p.namaProduk} size={96} />
                </View>
                <Text style={[u.nama, { minHeight: 40 }]} numberOfLines={2}>{p.namaProduk}</Text>
                <Text style={u.teks}>{p.stok ? `Stok: ${p.stok}` : 'Stok habis'}</Text>
                <View style={u.antara}>
                  <Text style={u.harga}>{rupiah(p.harga)}</Text>
                  {belanja && (
                    <Sentuh label={`Tambah ${p.namaProduk}`} style={u.bulat} mati={qty >= p.stok} onPress={() => ubah(p, qty + 1)}>
                      <Ikon name={qty ? 'checkmark-circle' : 'add-circle'} size={36} color={qty >= p.stok ? c.garis : c.utama} />
                    </Sentuh>
                  )}
                </View>
              </Sentuh>
            </Muncul>
          );
        })}
      </View>
    </Halaman>
  );
}
