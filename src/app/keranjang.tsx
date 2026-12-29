import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Image, Text, View } from "react-native";
import { api, isValidNomorHp } from "../lib/api";
import { GambarObat } from "../lib/art";
import { useAuth } from "../lib/auth";
import { useKeranjang } from "../lib/cart";
import { c } from "../lib/theme";
import { Pesanan, rupiah } from "../lib/types";
import {
  beriTahu,
  Halaman,
  Ikon,
  Input,
  Kosong,
  Muncul,
  NavBawah,
  Pilihan,
  pesanError,
  Sentuh,
  Tombol,
  u,
} from "../lib/ui";

// Harus sama dengan DEFAULT_DELIVERY_FEE di backend (ongkir dihitung server)
const ONGKIR = 10000;

export default function Keranjang() {
  const { user } = useAuth();
  const { items, ubah, kosongkan } = useKeranjang();
  const [kirim, setKirim] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [bayar, setBayar] = useState<"COD" | "QRIS">("COD");
  const [alamat, setAlamat] = useState("");
  const [catatan, setCatatan] = useState("");
  const [nomorHp, setNomorHp] = useState(user?.nomorHp ?? "");
  const [proses, setProses] = useState(false);

  if (!user) return <Redirect href="/" />;

  const subtotal = items.reduce((t, i) => t + i.produk.harga * i.qty, 0);
  const ongkir = kirim === "DELIVERY" ? ONGKIR : 0;
  const nav = user.role === "USER" ? <NavBawah aktif="keranjang" /> : null;
  const hpValid = !nomorHp.trim() || isValidNomorHp(nomorHp);
  const dataKirimValid =
    kirim !== "DELIVERY" ||
    (!!alamat.trim() && !!nomorHp.trim() && isValidNomorHp(nomorHp));

  async function pesan() {
    if (kirim === "DELIVERY") {
      if (!alamat.trim()) {
        beriTahu("Alamat pengantaran wajib diisi untuk pengiriman.");
        return;
      }
      if (!isValidNomorHp(nomorHp)) {
        beriTahu(
          "Nomor HP penerima harus diawali 08 atau +62 dengan panjang 10-15 karakter.",
        );
        return;
      }
    } else if (!hpValid) {
      beriTahu(
        "Format nomor HP tidak valid (gunakan 08 atau +62, 10-15 karakter).",
      );
      return;
    }

    setProses(true);
    try {
      const hasil = await api<Pesanan>("/api/orders", "POST", {
        metodePengiriman: kirim,
        metodePembayaran: bayar,
        alamatPengiriman: kirim === "DELIVERY" ? alamat.trim() : null,
        catatan: catatan.trim() || null,
        nomorHp: nomorHp.trim() || undefined,
        items: items.map((i) => ({ productId: i.produk.id, qty: i.qty })),
      });
      kosongkan();
      if (bayar === "QRIS") {
        router.replace({
          pathname: "/pesanan/[id]",
          params: { id: String(hasil.id) },
        });
      } else {
        router.replace({
          pathname: "/sukses",
          params: { id: String(hasil.id) },
        });
      }
    } catch (e) {
      beriTahu(pesanError(e));
      setProses(false);
    }
  }

  if (!items.length) {
    return (
      <Halaman kembali judul="Keranjang" bawah={nav}>
        <Kosong
          judul="Keranjangmu masih kosong"
          teks="Yuk, pilih obat yang kamu butuhkan."
        >
          <Tombol judul="Cari obat" onPress={() => router.replace("/produk")} />
        </Kosong>
      </Halaman>
    );
  }

  return (
    <Halaman
      kembali
      judul="Keranjang"
      sub={`${items.length} jenis obat`}
      bawah={
        <>
          <View style={u.antara}>
            <Text style={u.nama}>Total</Text>
            <Text style={[u.harga, { fontSize: 20 }]}>
              {rupiah(subtotal + ongkir)}
            </Text>
          </View>
          <Tombol
            judul={proses ? "Memproses..." : "Buat pesanan"}
            onPress={pesan}
            mati={proses || !dataKirimValid}
          />
        </>
      }
    >
      {items.map(({ produk, qty }, i) => (
        <Muncul
          key={produk.id}
          urut={i}
          style={[u.kartu, u.baris, { padding: 12 }]}
        >
          {produk.gambarUrl ? (
            <Image
              source={{ uri: produk.gambarUrl }}
              style={{ width: 52, height: 52, borderRadius: 10 }}
              resizeMode="cover"
            />
          ) : (
            <GambarObat nama={produk.namaProduk} size={52} />
          )}
          <View style={{ flex: 1 }}>
            <Text style={u.nama}>{produk.namaProduk}</Text>
            <Text style={u.harga}>{rupiah(produk.harga)}</Text>
          </View>
          <Sentuh label="Kurangi" onPress={() => ubah(produk, qty - 1)}>
            <Ikon name="remove-circle-outline" size={32} color={c.utama} />
          </Sentuh>
          <Text style={u.nama}>{qty}</Text>
          <Sentuh
            label="Tambah"
            mati={qty >= produk.stok}
            onPress={() => ubah(produk, qty + 1)}
          >
            <Ikon
              name="add-circle"
              size={32}
              color={qty >= produk.stok ? c.garis : c.utama}
            />
          </Sentuh>
        </Muncul>
      ))}

      <View style={u.kartu}>
        <Text style={u.nama}>Cara terima pesanan</Text>
        <Pilihan
          nilai={kirim}
          onPilih={setKirim}
          opsi={[
            { nilai: "PICKUP", label: "Ambil di apotek" },
            { nilai: "DELIVERY", label: "Diantar" },
          ]}
        />
        {kirim === "DELIVERY" && (
          <Input
            label="Alamat pengantaran"
            ikon="location-outline"
            value={alamat}
            onChangeText={setAlamat}
            placeholder="Jalan, nomor, patokan"
          />
        )}
        <Input
          label={
            kirim === "DELIVERY" ? "Nomor HP penerima" : "Nomor HP (opsional)"
          }
          ikon="call-outline"
          value={nomorHp}
          onChangeText={setNomorHp}
          keyboardType="phone-pad"
          placeholder="08..."
        />
        <Input
          label="Catatan untuk apoteker"
          ikon="create-outline"
          value={catatan}
          onChangeText={setCatatan}
          placeholder="Opsional"
        />
      </View>

      <View style={u.kartu}>
        <Text style={u.nama}>Pembayaran</Text>
        <Pilihan
          nilai={bayar}
          onPilih={setBayar}
          opsi={[
            { nilai: "COD", label: "Bayar di tempat (COD)" },
            { nilai: "QRIS", label: "QRIS" },
          ]}
        />
        <Text style={u.teks}>
          {bayar === "QRIS"
            ? "Setelah pesanan dibuat, selesaikan pembayaran QRIS dalam 30 menit."
            : "Pembayaran dilakukan saat pesanan diterima atau diambil."}
        </Text>
        <View style={u.antara}>
          <Text style={u.teks}>Subtotal</Text>
          <Text style={u.teks}>{rupiah(subtotal)}</Text>
        </View>
        <View style={u.antara}>
          <Text style={u.teks}>Ongkir</Text>
          <Text style={u.teks}>{rupiah(ongkir)}</Text>
        </View>
      </View>
    </Halaman>
  );
}
