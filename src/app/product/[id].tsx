import { router, useLocalSearchParams } from "expo-router";
import { Image, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import { api } from "../../lib/api";
import { GambarObat } from "../../lib/art";
import { useAuth } from "../../lib/auth";
import { useKeranjang } from "../../lib/cart";
import { Produk, rupiah } from "../../lib/types";
import {
  beriTahu,
  Halaman,
  Kosong,
  Muncul,
  pesanError,
  tanya,
  Tombol,
  u,
  useData,
} from "../../lib/ui";

export default function DetailObat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { items, ubah } = useKeranjang();
  const hasilData = useData(() => api<Produk>(`/api/products/${id}`), id);
  const p = hasilData.data as Produk | undefined;
  const { galat } = hasilData;

  if (!p) {
    return (
      <Halaman kembali judul="Detail Obat">
        <Kosong judul={galat || "Memuat..."} />
      </Halaman>
    );
  }

  const qty = items.find((i) => i.produk.id === p.id)?.qty ?? 0;
  const belanja = user?.role === "USER" || user?.role === "KASIR";

  function hapus() {
    tanya(`Hapus ${p!.namaProduk}?`, async () => {
      try {
        await api(`/api/products/${p!.id}`, "DELETE");
        router.replace("/admin");
      } catch (e) {
        beriTahu(pesanError(e));
      }
    });
  }

  return (
    <Halaman
      kembali
      judul="Detail Obat"
      header={
        <Animated.View
          entering={ZoomIn.duration(450)}
          style={{
            alignSelf: "center",
            backgroundColor: "#fff",
            borderRadius: 100,
            padding: 20,
            marginTop: 8,
          }}
        >
          {p.gambarUrl ? (
            <Image
              source={{ uri: p.gambarUrl }}
              style={{ width: 150, height: 150, borderRadius: 75 }}
              resizeMode="cover"
            />
          ) : (
            <GambarObat nama={p.namaProduk} size={150} />
          )}
        </Animated.View>
      }
      bawah={
        <>
          {belanja && (
            <Tombol
              ikon="bag-add"
              judul={
                qty
                  ? `Tambah lagi (${qty} di keranjang)`
                  : "Tambah ke keranjang"
              }
              mati={qty >= p.stok}
              onPress={() => ubah(p, qty + 1)}
            />
          )}
          {belanja && qty > 0 && (
            <Tombol
              judul="Lihat keranjang"
              jenis="garis"
              onPress={() => router.push("/keranjang")}
            />
          )}
          {!user && (
            <Tombol
              judul="Masuk untuk membeli"
              onPress={() => router.push("/")}
            />
          )}
          {user?.role === "ADMIN" && (
            <>
              <Tombol
                judul="Ubah obat"
                onPress={() =>
                  router.push({
                    pathname: "/admin/[id]",
                    params: { id: String(p.id) },
                  })
                }
              />
              <Tombol judul="Hapus obat" jenis="bahaya" onPress={hapus} />
            </>
          )}
        </>
      }
    >
      <Muncul style={u.kartu}>
        <Text style={[u.nama, { fontSize: 22 }]}>{p.namaProduk}</Text>
        <View style={u.antara}>
          <Text style={[u.harga, { fontSize: 22 }]}>{rupiah(p.harga)}</Text>
          <Text style={u.teks}>
            {p.stok ? `Stok: ${p.stok}` : "Stok habis"}
          </Text>
        </View>
      </Muncul>
      <Muncul urut={1} style={u.kartu}>
        <Text style={u.nama}>Kegunaan dan deskripsi</Text>
        <Text style={[u.teks, { lineHeight: 21 }]}>
          {p.keterangan || "Belum ada keterangan."}
        </Text>
      </Muncul>
    </Halaman>
  );
}
