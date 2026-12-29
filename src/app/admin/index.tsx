import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Image, Text, View } from "react-native";
import { api } from "../../lib/api";
import { GambarObat } from "../../lib/art";
import { useAuth } from "../../lib/auth";
import { c } from "../../lib/theme";
import { Produk, rupiah } from "../../lib/types";
import {
  beriTahu,
  Halaman,
  Ikon,
  Input,
  Muncul,
  pesanError,
  Sentuh,
  tanya,
  Tombol,
  u,
  useData,
} from "../../lib/ui";

export default function KelolaObat() {
  const { user, keluar } = useAuth();
  const [cari, setCari] = useState("");
  const hasilData = useData(
    () => api<Produk[]>(`/api/products?search=${encodeURIComponent(cari)}`),
    cari,
  );
  const data = hasilData.data as Produk[] | undefined;
  const { galat, muat } = hasilData;

  if (user?.role !== "ADMIN") return <Redirect href="/" />;

  function hapus(p: Produk) {
    tanya(`Hapus ${p.namaProduk}?`, async () => {
      try {
        await api(`/api/products/${p.id}`, "DELETE");
      } catch (e) {
        beriTahu(pesanError(e));
      }
      muat();
    });
  }
  const buka = (id: string) =>
    router.push({ pathname: "/admin/[id]", params: { id } });

  return (
    <Halaman
      judul="Kelola Obat"
      sub="Admin Apotek"
      muatUlang={muat}
      header={
        <View style={{ marginTop: 14 }}>
          <Input
            ikon="search"
            value={cari}
            onChangeText={setCari}
            placeholder="Cari nama obat..."
          />
        </View>
      }
      bawah={
        <>
          <Tombol ikon="add" judul="Tambah obat" onPress={() => buka("baru")} />
          <Tombol
            judul="Semua pesanan"
            jenis="garis"
            onPress={() => router.replace("/pesanan")}
          />
          <Tombol
            judul="Keluar"
            jenis="putih"
            onPress={async () => {
              await keluar();
              router.replace("/");
            }}
          />
        </>
      }
    >
      {!!galat && <Text style={u.teks}>{galat}</Text>}
      {data?.map((p: Produk, i: number) => {
        const tipis = p.stok <= 10;
        return (
          <Muncul
            key={p.id}
            urut={i}
            style={[
              u.kartu,
              u.baris,
              { padding: 12 },
              tipis && { borderWidth: 1.5, borderColor: "#FDBA74" },
            ]}
          >
            {p.gambarUrl ? (
              <Image
                source={{ uri: p.gambarUrl }}
                style={{ width: 48, height: 48, borderRadius: 10 }}
                resizeMode="cover"
              />
            ) : (
              <GambarObat nama={p.namaProduk} size={48} />
            )}
            <View style={{ flex: 1 }}>
              <Text style={u.nama}>{p.namaProduk}</Text>
              <Text style={u.teks}>
                {rupiah(p.harga)} - Stok {p.stok}
              </Text>
              {tipis && (
                <Text style={[u.teks, { color: c.awas }]}>Stok menipis</Text>
              )}
            </View>
            <Sentuh
              label={`Ubah ${p.namaProduk}`}
              style={u.bulat}
              onPress={() => buka(String(p.id))}
            >
              <Ikon name="pencil" size={20} color={c.utama} />
            </Sentuh>
            <Sentuh
              label={`Hapus ${p.namaProduk}`}
              style={u.bulat}
              onPress={() => hapus(p)}
            >
              <Ikon name="trash-outline" size={20} color={c.bahaya} />
            </Sentuh>
          </Muncul>
        );
      })}
    </Halaman>
  );
}
