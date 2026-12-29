import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { c } from "../../lib/theme";
import type { Produk } from "../../lib/types";
import {
  beriTahu,
  Halaman,
  Input,
  Muncul,
  pesanError,
  Sentuh,
  Tombol,
  u,
} from "../../lib/ui";

type Referensi = {
  nie: string;
  nama: string;
  produsen: string;
  kemasan: string;
  golongan: string;
};
const namaGolongan: Record<string, string> = {
  BEBAS: "Obat bebas",
  BEBAS_TERBATAS: "Bebas terbatas",
  KERAS: "Obat keras - perlu resep",
  NARKOTIKA: "Narkotika",
  PSIKOTROPIKA: "Psikotropika",
  LAINNYA: "Golongan lain",
};
const dilarang = ["KERAS", "NARKOTIKA", "PSIKOTROPIKA"];

export default function FormObat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const baru = id === "baru";
  const [form, setForm] = useState({
    namaProduk: "",
    harga: "",
    stok: "",
    keterangan: "",
    gambarUrl: "",
  });
  const [proses, setProses] = useState(!baru);

  useEffect(() => {
    if (baru) return;
    api<Produk>(`/api/products/${id}`)
      .then((p) => {
        setForm({
          namaProduk: p.namaProduk,
          harga: String(p.harga),
          stok: String(p.stok),
          keterangan: p.keterangan ?? "",
          gambarUrl: p.gambarUrl ?? "",
        });
        setProses(false);
      })
      .catch((e) => {
        beriTahu(pesanError(e));
        setProses(false);
      });
  }, [id, baru]);

  const [cari, setCari] = useState("");
  const [hasil, setHasil] = useState<Referensi[]>([]);
  const [info, setInfo] = useState("");

  if (user?.role !== "ADMIN") return <Redirect href="/" />;

  async function cariBpom() {
    setInfo("Mencari...");
    setHasil([]);
    try {
      const data = await api<Referensi[]>(
        `/api/referensi-obat?q=${encodeURIComponent(cari.trim())}`,
      );
      setHasil(data.slice(0, 8));
      setInfo(
        data.length ? "Ketuk salah satu untuk mengisi form" : "Tidak ditemukan",
      );
    } catch (e) {
      setInfo(pesanError(e));
    }
  }

  function pilih(r: Referensi) {
    setForm((lama) => ({
      ...lama,
      namaProduk: `${r.nama} (${r.produsen})`,
      keterangan: `${r.kemasan}. Produsen: ${r.produsen}. NIE: ${r.nie}.`,
    }));
    setHasil([]);
    setInfo("Nama terisi. Lengkapi harga dan stok.");
  }

  const isi = (kunci: keyof typeof form) => (v: string) =>
    setForm((lama) => ({ ...lama, [kunci]: v }));

  async function simpan() {
    setProses(true);
    try {
      await api(
        baru ? "/api/products" : `/api/products/${id}`,
        baru ? "POST" : "PUT",
        {
          namaProduk: form.namaProduk.trim(),
          harga: Number(form.harga),
          stok: Number(form.stok),
          keterangan: form.keterangan.trim(),
          gambarUrl: form.gambarUrl.trim() ? form.gambarUrl.trim() : null,
        },
      );
      router.replace("/admin");
    } catch (e) {
      beriTahu(pesanError(e));
      setProses(false);
    }
  }

  return (
    <Halaman
      kembali
      judul={baru ? "Tambah Obat" : "Ubah Obat"}
      sub="Admin Apotek"
    >
      {baru && (
        <Muncul style={u.kartu}>
          <Input
            label="Cari data BPOM"
            ikon="search"
            value={cari}
            onChangeText={setCari}
            placeholder="contoh: paracetamol"
          />
          <Tombol
            judul="Cari data BPOM"
            jenis="garis"
            mati={cari.trim().length < 3}
            onPress={cariBpom}
          />
          {!!info && <Text style={u.teks}>{info}</Text>}
          {hasil.map((r, i) => {
            const terlarang = dilarang.includes(r.golongan);
            return (
              <Sentuh
                key={`${r.nie}-${i}`}
                onPress={terlarang ? undefined : () => pilih(r)}
              >
                <View
                  style={{
                    borderTopWidth: 1,
                    borderColor: c.garis,
                    paddingTop: 8,
                    gap: 2,
                    opacity: terlarang ? 0.5 : 1,
                  }}
                >
                  <Text style={u.nama}>{r.nama}</Text>
                  <Text style={u.teks}>
                    {r.produsen} - {r.kemasan}
                  </Text>
                  <Text style={[u.teks, terlarang && { color: c.bahaya }]}>
                    {namaGolongan[r.golongan]} - {r.nie}
                  </Text>
                </View>
              </Sentuh>
            );
          })}
        </Muncul>
      )}

      <Muncul style={u.kartu}>
        <Input
          label="Nama obat"
          value={form.namaProduk}
          onChangeText={isi("namaProduk")}
        />
        <Input
          label="Harga (Rp)"
          value={form.harga}
          onChangeText={isi("harga")}
          keyboardType="number-pad"
        />
        <Input
          label="Stok"
          value={form.stok}
          onChangeText={isi("stok")}
          keyboardType="number-pad"
        />
        <Input
          label="Keterangan"
          value={form.keterangan}
          onChangeText={isi("keterangan")}
        />
        <Input
          label="URL gambar (opsional)"
          value={form.gambarUrl}
          onChangeText={isi("gambarUrl")}
          placeholder="https://..."
        />
        <Tombol
          judul="Simpan obat"
          onPress={simpan}
          mati={proses || !form.namaProduk.trim() || !form.harga || !form.stok}
        />
      </Muncul>
    </Halaman>
  );
}
