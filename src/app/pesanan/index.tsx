import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { api } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { kode, Pesanan, rupiah, selesai } from "../../lib/types";
import {
  beriTahu,
  Halaman,
  Kosong,
  Lencana,
  Muncul,
  NavBawah,
  Pilihan,
  pesanError,
  Sentuh,
  tanya,
  Tombol,
  u,
  useData,
} from "../../lib/ui";

type Tab = "aktif" | "riwayat" | "tersedia";
type PesananDenganHp = Pesanan & {
  nomorHp?: string | null;
  user?: Pesanan["user"] & { nomorHp?: string | null };
};

export default function DaftarPesanan() {
  const { user, keluar } = useAuth();
  const role = user?.role;
  const [tab, setTab] = useState<Tab>(role === "DRIVER" ? "tersedia" : "aktif");

  const hasilData = useData(
    async (): Promise<PesananDenganHp[]> => {
      if (!role) return [];
      const alamat =
        role === "USER"
          ? "/api/orders/my-orders"
          : role === "DRIVER"
            ? `/api/orders/driver/${tab === "tersedia" ? "available" : "my-deliveries"}`
            : "/api/orders";
      const semua = await api<PesananDenganHp[]>(alamat);
      return tab === "tersedia"
        ? semua
        : semua.filter((p) => selesai(p.status) === (tab === "riwayat"));
    },
    tab,
    8000,
  );

  const data = hasilData.data as PesananDenganHp[] | undefined;
  const { galat, muat } = hasilData;

  if (!user) return <Redirect href="/" />;

  function ambil(id: number) {
    tanya("Ambil antaran ini?", async () => {
      try {
        await api(`/api/orders/${id}/take-delivery`, "PATCH");
        router.push({ pathname: "/pesanan/[id]", params: { id: String(id) } });
      } catch (e) {
        beriTahu(pesanError(e));
        muat();
      }
    });
  }

  const opsi: { nilai: Tab; label: string }[] = [
    ...(role === "DRIVER"
      ? [{ nilai: "tersedia" as Tab, label: "Tersedia" }]
      : []),
    { nilai: "aktif", label: role === "DRIVER" ? "Antaran saya" : "Aktif" },
    { nilai: "riwayat", label: "Riwayat" },
  ];
  const judul = {
    USER: "Pesanan Saya",
    KASIR: "Antrean Pesanan",
    DRIVER: "Daftar Antaran",
    ADMIN: "Semua Pesanan",
  }[user.role];

  return (
    <Halaman
      judul={judul}
      sub={role === "USER" ? "Pantau obatmu di sini" : `${user.nama}`}
      muatUlang={muat}
      bawah={
        role === "USER" ? (
          <NavBawah aktif="pesanan" />
        ) : role === "ADMIN" ? (
          <Tombol
            judul="Kelola obat"
            jenis="garis"
            onPress={() => router.replace("/admin")}
          />
        ) : (
          <>
            {role === "KASIR" && (
              <Tombol
                ikon="add"
                judul="Buat pesanan"
                onPress={() => router.push("/produk")}
              />
            )}
            <Tombol
              judul="Keluar"
              jenis="garis"
              onPress={async () => {
                await keluar();
                router.replace("/");
              }}
            />
          </>
        )
      }
    >
      <Pilihan opsi={opsi} nilai={tab} onPilih={setTab} />
      {!!galat && <Text style={u.teks}>{galat}</Text>}
      {!data && !galat && <Kosong judul="Memuat..." />}
      {data?.length === 0 && (
        <Kosong
          judul="Belum ada pesanan"
          teks="Tarik ke bawah untuk menyegarkan."
        />
      )}

      {data?.map((p: PesananDenganHp, i: number) => {
        const hpPembeli = p.nomorHp || p.user?.nomorHp;
        return (
          <Muncul key={p.id} urut={i}>
            <Sentuh
              style={u.kartu}
              onPress={
                tab === "tersedia"
                  ? undefined
                  : () =>
                      router.push({
                        pathname: "/pesanan/[id]",
                        params: { id: String(p.id) },
                      })
              }
            >
              <View style={u.antara}>
                <Text style={u.teks}>{kode(p)}</Text>
                <Lencana status={p.status} />
              </View>
              <Text style={u.nama}>
                {role === "USER"
                  ? p.orderItems
                      .map(
                        (x: PesananDenganHp["orderItems"][number]) =>
                          x.product.namaProduk,
                      )
                      .join(", ")
                  : p.user.nama}
              </Text>
              {role === "DRIVER" && !!hpPembeli && (
                <Text style={u.teks}>HP: {hpPembeli}</Text>
              )}
              <Text style={u.teks}>
                {p.metodePengiriman === "DELIVERY"
                  ? `Diantar ke ${p.alamatPengiriman}`
                  : "Ambil di apotek"}
              </Text>
              <Text style={u.harga}>{rupiah(p.totalHarga)}</Text>
            </Sentuh>
            {tab === "tersedia" && (
              <View style={{ marginTop: 8 }}>
                <Tombol
                  ikon="bicycle"
                  judul="Ambil antaran"
                  onPress={() => ambil(p.id)}
                />
              </View>
            )}
          </Muncul>
        );
      })}
    </Halaman>
  );
}
