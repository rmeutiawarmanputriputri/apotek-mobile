export type Role = "ADMIN" | "KASIR" | "DRIVER" | "USER";
export type User = {
  id: number;
  nama: string;
  email: string;
  role: Role;
  nomorHp?: string | null;
};
export type Produk = {
  id: number;
  namaProduk: string;
  harga: number;
  stok: number;
  keterangan: string;
  gambarUrl?: string | null;
  mobileUrl?: string;
};
export type Status =
  | "PENDING"
  | "DIBAYAR"
  | "DIPROSES"
  | "SIAP_DIAMBIL"
  | "SIAP_DIANTAR"
  | "DIANTAR"
  | "SELESAI"
  | "DIBATALKAN";
export type Pesanan = {
  id: number;
  status: Status;
  metodePengiriman: "PICKUP" | "DELIVERY";
  metodePembayaran: "QRIS" | "COD";
  alamatPengiriman: string | null;
  catatan: string | null;
  nomorHp?: string | null;
  ongkir: number;
  totalHarga: number;
  createdAt: string;
  user: User;
  driver: User | null;
  orderItems: {
    id: number;
    qty: number;
    hargaSatuan: number;
    product: Produk;
  }[];
};

export const rupiah = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
export const kode = (p: Pesanan) =>
  `#APT-${new Date(p.createdAt).getFullYear()}-${String(p.id).padStart(3, "0")}`;
export const selesai = (s: Status) => s === "SELESAI" || s === "DIBATALKAN";

export const labelStatus: Record<Status, string> = {
  PENDING: "Menunggu",
  DIBAYAR: "Dibayar",
  DIPROSES: "Disiapkan",
  SIAP_DIAMBIL: "Siap diambil",
  SIAP_DIANTAR: "Siap diantar",
  DIANTAR: "Diantar",
  SELESAI: "Selesai",
  DIBATALKAN: "Dibatalkan",
};

// Urutan perhentian di "Perjalanan Obat"
export const rute = (p: Pesanan): { status: Status; judul: string }[] => [
  { status: "PENDING", judul: "Pesanan masuk" },
  { status: "DIPROSES", judul: "Disiapkan" },
  ...(p.metodePengiriman === "DELIVERY"
    ? [
        { status: "SIAP_DIANTAR" as Status, judul: "Siap diantar" },
        { status: "DIANTAR" as Status, judul: "Dalam perjalanan" },
        { status: "SELESAI" as Status, judul: "Sampai" },
      ]
    : [
        { status: "SIAP_DIAMBIL" as Status, judul: "Siap diambil" },
        { status: "SELESAI" as Status, judul: "Selesai" },
      ]),
];
export const posisi = (p: Pesanan) =>
  Math.max(
    0,
    rute(p).findIndex(
      (r) => r.status === (p.status === "DIBAYAR" ? "PENDING" : p.status),
    ),
  );

export const kalimat: Record<Status, string> = {
  PENDING: "Pesananmu sudah masuk. Kami segera memeriksanya.",
  DIBAYAR: "Pembayaran diterima. Kami segera menyiapkannya.",
  DIPROSES: "Obatmu sedang disiapkan dengan hati-hati.",
  SIAP_DIAMBIL: "Obatmu sudah siap. Yuk, ambil di apotek.",
  SIAP_DIANTAR: "Paketmu sudah rapi, menunggu kurir.",
  DIANTAR: "Kurir sedang menuju ke tempatmu.",
  SELESAI: "Sudah sampai. Semoga lekas sehat ya!",
  DIBATALKAN: "Pesanan ini dibatalkan.",
};
