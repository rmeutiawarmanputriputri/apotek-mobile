import { Redirect, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Text, View } from "react-native";
import Animated, { ZoomIn } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { api } from "../../lib/api";
import { Pilo } from "../../lib/art";
import { useAuth } from "../../lib/auth";
import { c } from "../../lib/theme";
import {
  kalimat,
  kode,
  labelStatus,
  Pesanan,
  posisi,
  rupiah,
  rute,
  Status,
} from "../../lib/types";
import {
  beriTahu,
  Halaman,
  Ikon,
  Input,
  Kosong,
  Lencana,
  Muncul,
  pesanError,
  tanya,
  Tombol,
  u,
  useData,
} from "../../lib/ui";

type PesananDetail = Pesanan & {
  nomorHp?: string | null;
  user: Pesanan["user"] & { nomorHp?: string | null };
  orderItems: Array<
    Pesanan["orderItems"][number] & {
      product: Pesanan["orderItems"][number]["product"];
    }
  >;
};

function langkahBerikut(p: Pesanan): Status | null {
  if (p.status === "PENDING" || p.status === "DIBAYAR") return "DIPROSES";
  if (p.status === "DIPROSES")
    return p.metodePengiriman === "PICKUP" ? "SIAP_DIAMBIL" : "SIAP_DIANTAR";
  if (p.status === "SIAP_DIAMBIL") return "SELESAI";
  return null;
}

function Perjalanan({ p }: { p: Pesanan }) {
  const titik = rute(p);
  const kini = posisi(p);
  return (
    <View style={u.kartu}>
      {titik.map((r, i) => {
        const lewat = i <= kini;
        return (
          <Muncul
            key={r.status}
            urut={i}
            style={{ flexDirection: "row", gap: 12, height: 66 }}
          >
            <View
              style={{
                width: 84,
                height: 52,
                alignItems: i % 2 ? "flex-end" : "flex-start",
                justifyContent: "center",
              }}
            >
              {i < titik.length - 1 && (
                <Svg
                  width={84}
                  height={120}
                  style={{ position: "absolute", left: 0, top: 0 }}
                >
                  <Path
                    d={`M${i % 2 ? 58 : 26} 26 C${i % 2 ? 58 : 26} 60 ${i % 2 ? 26 : 58} 58 ${i % 2 ? 26 : 58} 92`}
                    stroke={i < kini ? c.utama : c.langit}
                    strokeWidth={3}
                    strokeDasharray="2 7"
                    strokeLinecap="round"
                    fill="none"
                  />
                </Svg>
              )}
              {i === kini ? (
                <Pilo size={52} lambai />
              ) : (
                <View
                  style={{
                    marginHorizontal: 10,
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: lewat ? c.utama : c.kabut,
                  }}
                >
                  <Ikon
                    name={lewat ? "checkmark" : "ellipse"}
                    size={lewat ? 18 : 8}
                    color={lewat ? "#fff" : c.langit}
                  />
                </View>
              )}
            </View>
            <View style={{ flex: 1, justifyContent: "center" }}>
              <Text style={[u.nama, !lewat && { color: "#94A3B8" }]}>
                {r.judul}
              </Text>
              {i === kini && <Text style={u.teks}>Kamu ada di sini</Text>}
            </View>
          </Muncul>
        );
      })}
    </View>
  );
}

export default function DetailPesanan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [proses, setProses] = useState(false);
  const [bukaGagalAntar, setBukaGagalAntar] = useState(false);
  const [alasanGagal, setAlasanGagal] = useState("");
  const [infoBayar, setInfoBayar] = useState("");

  const hasilData = useData(
    () => api<PesananDetail>(`/api/orders/${id}`),
    id,
    5000,
  );
  const p = hasilData.data as PesananDetail | undefined;
  const { galat, muat } = hasilData;

  if (!user) return <Redirect href="/" />;
  if (!p)
    return (
      <Halaman kembali judul="Detail Pesanan">
        <Kosong judul={galat || "Memuat..."} />
      </Halaman>
    );

  function aksi(pertanyaan: string, path: string, body?: object) {
    tanya(pertanyaan, async () => {
      setProses(true);
      try {
        await api(`/api/orders/${id}/${path}`, "PATCH", body);
      } catch (e) {
        beriTahu(pesanError(e));
      }
      await muat();
      setProses(false);
    });
  }

  async function bayarQris() {
    setProses(true);
    try {
      const res = await api<{
        paymentUrl?: string;
        snapUrl?: string;
        redirectUrl?: string;
      }>(`/api/orders/${id}/pay`, "POST");
      const url = res?.paymentUrl || res?.snapUrl || res?.redirectUrl;
      if (url) {
        await Linking.openURL(url);
      }
      setInfoBayar(
        "Tautan QRIS dibuka. Selesaikan dalam 30 menit agar pesanan tidak otomatis dibatalkan.",
      );
      await muat();
    } catch (e) {
      beriTahu(pesanError(e));
    } finally {
      setProses(false);
    }
  }

  async function cekStatusBayar() {
    setProses(true);
    try {
      const st = await api<{
        statusPembayaran?: string;
        paymentStatus?: string;
        status?: string;
      }>(`/api/orders/${id}/payment-status`);
      const label =
        st?.statusPembayaran ||
        st?.paymentStatus ||
        st?.status ||
        "Terperbarui";
      setInfoBayar(`Status pembayaran: ${label}`);
      await muat();
    } catch (e) {
      beriTahu(pesanError(e));
    } finally {
      setProses(false);
    }
  }

  async function kirimGagalAntar() {
    const alasan = alasanGagal.trim();
    if (!alasan) {
      beriTahu("Alasan gagal antar wajib diisi.");
      return;
    }
    setProses(true);
    try {
      await api(`/api/orders/${id}/fail-delivery`, "PATCH", { alasan });
      setAlasanGagal("");
      setBukaGagalAntar(false);
      await muat();
    } catch (e) {
      beriTahu(pesanError(e));
    } finally {
      setProses(false);
    }
  }

  const petugas = user.role === "KASIR" || user.role === "ADMIN";
  const lanjut = langkahBerikut(p);
  const bisaBatalPetugas = !["DIANTAR", "SELESAI", "DIBATALKAN"].includes(
    p.status,
  );
  const pembeli = user.role === "USER";
  const bisaBatalPembeli = pembeli && p.status === "PENDING";
  const tampilQris =
    pembeli &&
    p.metodePembayaran === "QRIS" &&
    !["SELESAI", "DIBATALKAN"].includes(p.status);
  const hpPembeli = p.nomorHp || p.user?.nomorHp;

  return (
    <Halaman
      kembali
      muatUlang={muat}
      judul={pembeli ? "Perjalanan Obat" : p.user.nama}
      sub={kode(p)}
      header={
        pembeli ? (
          <Animated.View
            key={p.status}
            entering={ZoomIn.duration(350)}
            style={{ marginTop: 12 }}
          >
            <Text style={[u.judulHeader, { fontSize: 18, lineHeight: 26 }]}>
              {kalimat[p.status]}
            </Text>
          </Animated.View>
        ) : undefined
      }
      bawah={
        <>
          {petugas && lanjut && (
            <Tombol
              judul={`Tandai ${labelStatus[lanjut].toLowerCase()}`}
              mati={proses}
              onPress={() =>
                aksi(`Ubah status ke "${labelStatus[lanjut]}"?`, "status", {
                  status: lanjut,
                })
              }
            />
          )}
          {petugas && bisaBatalPetugas && (
            <Tombol
              judul="Batalkan pesanan"
              jenis="bahaya"
              mati={proses}
              onPress={() =>
                aksi("Batalkan pesanan ini?", "status", {
                  status: "DIBATALKAN",
                })
              }
            />
          )}
          {bisaBatalPembeli && (
            <Tombol
              judul="Batalkan pesanan"
              jenis="bahaya"
              mati={proses}
              onPress={() =>
                aksi("Batalkan pesanan yang masih PENDING ini?", "cancel")
              }
            />
          )}
          {user.role === "DRIVER" && p.status === "DIANTAR" && (
            <>
              <Tombol
                ikon="checkmark-circle"
                judul="Selesai diantar"
                mati={proses}
                onPress={() =>
                  aksi("Pesanan sudah diterima pembeli?", "complete-delivery")
                }
              />
              {!bukaGagalAntar ? (
                <Tombol
                  judul="Gagal antar"
                  jenis="garis"
                  mati={proses}
                  onPress={() => setBukaGagalAntar(true)}
                />
              ) : (
                <View style={u.kartu}>
                  <Input
                    label="Alasan gagal antar (wajib)"
                    value={alasanGagal}
                    onChangeText={setAlasanGagal}
                  />
                  <Tombol
                    judul="Kirim gagal antar"
                    mati={proses || !alasanGagal.trim()}
                    onPress={kirimGagalAntar}
                  />
                  <Tombol
                    judul="Batal"
                    jenis="garis"
                    mati={proses}
                    onPress={() => {
                      setBukaGagalAntar(false);
                      setAlasanGagal("");
                    }}
                  />
                </View>
              )}
            </>
          )}
        </>
      }
    >
      {pembeli && p.status !== "DIBATALKAN" ? (
        <Perjalanan p={p} />
      ) : (
        <View style={[u.kartu, u.antara]}>
          <Text style={u.nama}>Status saat ini</Text>
          <Lencana status={p.status} />
        </View>
      )}

      {tampilQris && (
        <View style={u.kartu}>
          <Text style={u.nama}>Pembayaran QRIS</Text>
          <Text style={u.teks}>
            Jika QRIS tidak dibayar dalam 30 menit, pesanan otomatis dibatalkan
            dan stok kembali.
          </Text>
          {!!infoBayar && <Text style={u.teks}>{infoBayar}</Text>}
          <Tombol judul="Bayar QRIS" mati={proses} onPress={bayarQris} />
          <Tombol
            judul="Cek status bayar"
            jenis="garis"
            mati={proses}
            onPress={cekStatusBayar}
          />
        </View>
      )}

      <View style={u.kartu}>
        <Text style={u.nama}>
          {p.metodePengiriman === "DELIVERY"
            ? "Pengantaran"
            : "Ambil di apotek"}
        </Text>
        {!!p.alamatPengiriman && (
          <Text style={[u.nama, user.role === "DRIVER" && { fontSize: 20 }]}>
            {p.alamatPengiriman}
          </Text>
        )}
        {!!hpPembeli && (
          <Text style={u.teks}>
            HP pembeli: {hpPembeli}
            {user.role === "DRIVER" ? "  •  Ketuk untuk hubungi" : ""}
          </Text>
        )}
        {user.role === "DRIVER" && !!hpPembeli && (
          <Tombol
            judul="Hubungi pembeli"
            jenis="garis"
            onPress={() =>
              Linking.openURL(`tel:${hpPembeli.replace(/\s+/g, "")}`)
            }
          />
        )}
        {!!p.catatan && <Text style={u.teks}>Catatan: {p.catatan}</Text>}
        {!!p.driver && <Text style={u.teks}>Kurir: {p.driver.nama}</Text>}
        <Text style={u.teks}>
          {new Date(p.createdAt).toLocaleString("id-ID")}
        </Text>
      </View>

      <View style={u.kartu}>
        <Text style={u.nama}>Rincian obat</Text>
        {p.orderItems.map((i) => (
          <View key={i.id} style={u.antara}>
            <Text style={[u.teks, { flex: 1 }]}>
              {i.qty} x {i.product.namaProduk}
            </Text>
            <Text style={u.teks}>{rupiah(i.qty * i.hargaSatuan)}</Text>
          </View>
        ))}
        <View style={u.antara}>
          <Text style={u.teks}>Ongkir</Text>
          <Text style={u.teks}>{rupiah(p.ongkir)}</Text>
        </View>
        <View style={u.antara}>
          <Text style={u.nama}>
            {p.metodePembayaran === "COD" ? "Bayar di tempat" : "Total"}
          </Text>
          <Text style={[u.harga, { fontSize: 20 }]}>
            {rupiah(p.totalHarga)}
          </Text>
        </View>
      </View>
    </Halaman>
  );
}
