import React, { useState } from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  cancelPendingOrder,
  failDriverDelivery,
  getOrderPaymentStatus,
  payOrderQris,
} from "../../lib/apotekFeatures";

interface BuyerOrderActionsProps {
  orderId: number | string;
  status: string;
  metodePembayaran: "QRIS" | "COD";
  onUpdated: () => void;
}

export function BuyerOrderActions({
  orderId,
  status,
  metodePembayaran,
  onUpdated,
}: BuyerOrderActionsProps) {
  const [loading, setLoading] = useState(false);
  const [infoBayar, setInfoBayar] = useState<string | null>(null);

  const bisaBatal = status === "PENDING";
  const tampilkanQris =
    metodePembayaran === "QRIS" &&
    status !== "SELESAI" &&
    status !== "DIBATALKAN";

  async function handleBayarQris() {
    setLoading(true);
    try {
      const res = await payOrderQris(orderId);
      const url = res.paymentUrl || res.snapUrl || res.redirectUrl;
      if (url) {
        await Linking.openURL(url);
        setInfoBayar(
          "Halaman QRIS dibuka. Selesaikan pembayaran dalam 30 menit agar tidak otomatis dibatalkan.",
        );
      } else {
        setInfoBayar("Permintaan QRIS dibuat. Silakan cek status pembayaran.");
      }
      onUpdated();
    } catch (err) {
      Alert.alert(
        "Gagal memulai QRIS",
        err instanceof Error ? err.message : "Terjadi kesalahan",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleCekStatus() {
    setLoading(true);
    try {
      const st = await getOrderPaymentStatus(orderId);
      const labelStatus =
        st.statusPembayaran ||
        st.paymentStatus ||
        st.orderStatus ||
        st.status ||
        "Terperbarui";
      setInfoBayar(`Status pembayaran saat ini: ${labelStatus}`);
      onUpdated();
    } catch (err) {
      Alert.alert(
        "Gagal cek pembayaran",
        err instanceof Error ? err.message : "Terjadi kesalahan",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleBatalkan() {
    Alert.alert(
      "Batalkan Pesanan",
      "Yakin ingin membatalkan pesanan ini? Stok obat akan dikembalikan.",
      [
        { text: "Kembali", style: "cancel" },
        {
          text: "Ya, Batalkan",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            try {
              await cancelPendingOrder(orderId);
              Alert.alert("Berhasil", "Pesanan telah dibatalkan.");
              onUpdated();
            } catch (err) {
              Alert.alert(
                "Gagal membatalkan",
                err instanceof Error ? err.message : "Terjadi kesalahan",
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  }

  return (
    <View style={styles.box}>
      {tampilkanQris && (
        <View style={styles.qrisBox}>
          <Text style={styles.catatanQris}>
            Pembayaran QRIS berlaku hingga 30 menit; jika melewati batas waktu,
            pesanan otomatis dibatalkan.
          </Text>
          <View style={styles.barisTombol}>
            <TouchableOpacity
              style={[styles.tombolUtama, loading && styles.nonaktif]}
              disabled={loading}
              onPress={handleBayarQris}
            >
              <Text style={styles.teksPutih}>Bayar QRIS</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tombolSekunder, loading && styles.nonaktif]}
              disabled={loading}
              onPress={handleCekStatus}
            >
              <Text style={styles.teksBiru}>Cek Status Bayar</Text>
            </TouchableOpacity>
          </View>
          {infoBayar && <Text style={styles.infoTeks}>{infoBayar}</Text>}
        </View>
      )}

      {bisaBatal && (
        <TouchableOpacity
          style={[styles.tombolBahaya, loading && styles.nonaktif]}
          disabled={loading}
          onPress={handleBatalkan}
        >
          <Text style={styles.teksPutih}>Batalkan Pesanan</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

interface DriverDeliveryActionsProps {
  orderId: number | string;
  nomorHpPembeli?: string | null;
  onUpdated: () => void;
}

export function DriverDeliveryActions({
  orderId,
  nomorHpPembeli,
  onUpdated,
}: DriverDeliveryActionsProps) {
  const [alasan, setAlasan] = useState("");
  const [tampilFormGagal, setTampilFormGagal] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleHubungiPembeli() {
    if (!nomorHpPembeli) {
      Alert.alert("Info", "Nomor HP pembeli tidak tersedia.");
      return;
    }
    const cleanPhone = nomorHpPembeli.replace(/\s+/g, "");
    await Linking.openURL(`tel:${cleanPhone}`);
  }

  async function handleKirimGagalAntar() {
    if (!alasan.trim()) {
      Alert.alert(
        "Wajib Diisi",
        "Masukkan alasan gagal antar terlebih dahulu.",
      );
      return;
    }

    setLoading(true);
    try {
      await failDriverDelivery(orderId, alasan);
      setAlasan("");
      setTampilFormGagal(false);
      Alert.alert(
        "Status Diperbarui",
        "Gagal antar dicatat. Pesanan dikembalikan ke status SIAP_DIANTAR.",
      );
      onUpdated();
    } catch (err) {
      Alert.alert(
        "Gagal mengirim",
        err instanceof Error ? err.message : "Terjadi kesalahan",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.box}>
      <Text style={styles.labelHp}>
        No. HP Pembeli:{" "}
        <Text style={styles.nilaiHp}>{nomorHpPembeli || "-"}</Text>
      </Text>

      {nomorHpPembeli ? (
        <TouchableOpacity
          style={styles.tombolSekunder}
          onPress={handleHubungiPembeli}
        >
          <Text style={styles.teksBiru}>Hubungi Pembeli</Text>
        </TouchableOpacity>
      ) : null}

      {!tampilFormGagal ? (
        <TouchableOpacity
          style={styles.tombolPeringatan}
          onPress={() => setTampilFormGagal(true)}
        >
          <Text style={styles.teksPutih}>Tandai Gagal Antar</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.formGagal}>
          <Text style={styles.labelForm}>Alasan Gagal Antar (Wajib)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Pembeli tidak ada di lokasi"
            placeholderTextColor="#888"
            value={alasan}
            onChangeText={setAlasan}
          />
          <View style={styles.barisTombol}>
            <TouchableOpacity
              style={[styles.tombolPeringatan, loading && styles.nonaktif]}
              disabled={loading}
              onPress={handleKirimGagalAntar}
            >
              <Text style={styles.teksPutih}>Kirim Gagal Antar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tombolBatalKecil}
              disabled={loading}
              onPress={() => {
                setTampilFormGagal(false);
                setAlasan("");
              }}
            >
              <Text style={styles.teksSekunder}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10, marginTop: 8 },
  qrisBox: {
    backgroundColor: "#F8FBFF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  catatanQris: { fontSize: 12, color: "#5B6B8C", lineHeight: 17 },
  infoTeks: { fontSize: 12, color: "#1D4ED8", fontWeight: "600" },
  barisTombol: { flexDirection: "row", gap: 8, alignItems: "center" },
  tombolUtama: {
    flex: 1,
    backgroundColor: "#2563EB",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  tombolSekunder: {
    flex: 1,
    backgroundColor: "#EAF4FF",
    borderWidth: 1,
    borderColor: "#93C5FD",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  tombolBahaya: {
    backgroundColor: "#DC2626",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  tombolPeringatan: {
    flex: 1,
    backgroundColor: "#B45309",
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  tombolBatalKecil: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  teksPutih: { color: "#FFFFFF", fontWeight: "600", fontSize: 13 },
  teksBiru: { color: "#1D4ED8", fontWeight: "600", fontSize: 13 },
  teksSekunder: { color: "#475569", fontWeight: "600", fontSize: 13 },
  labelHp: { fontSize: 14, color: "#172554" },
  nilaiHp: { fontWeight: "700" },
  formGagal: { gap: 8, marginTop: 4 },
  labelForm: { fontSize: 13, fontWeight: "600", color: "#172554" },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#FFFFFF",
    color: "#0F172A",
  },
  nonaktif: { opacity: 0.6 },
});
