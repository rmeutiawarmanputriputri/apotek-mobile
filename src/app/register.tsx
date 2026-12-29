import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { c } from "../lib/theme";
import { Halaman, Input, Muncul, pesanError, Tombol, u } from "../lib/ui";

export default function Daftar() {
  const { masuk } = useAuth();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nomorHp, setNomorHp] = useState("");
  const [pesan, setPesan] = useState("");
  const [proses, setProses] = useState(false);

  const hpBersih = nomorHp.trim();
  const hpValid =
    /^(08|\+62)\d+$/.test(hpBersih) &&
    hpBersih.length >= 10 &&
    hpBersih.length <= 15;

  async function kirim() {
    if (!hpValid) {
      setPesan("Nomor HP wajib diawali 08 atau +62 (10-15 karakter).");
      return;
    }
    setProses(true);
    setPesan("");
    try {
      await api("/api/auth/register", "POST", {
        nama: nama.trim(),
        email: email.trim(),
        password,
        nomorHp: hpBersih,
      });
      await masuk(email.trim(), password);
      router.replace("/produk");
    } catch (e) {
      setPesan(pesanError(e));
      setProses(false);
    }
  }

  return (
    <Halaman kembali judul="Daftar Akun" sub="Kenalan dulu, yuk">
      <Muncul style={u.kartu}>
        <Input
          label="Nama lengkap"
          ikon="person-outline"
          value={nama}
          onChangeText={setNama}
        />
        <Input
          label="Email"
          ikon="mail-outline"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input
          label="Nomor HP (08... atau +62...)"
          ikon="call-outline"
          value={nomorHp}
          onChangeText={setNomorHp}
          keyboardType="phone-pad"
        />
        <Input
          label="Kata sandi (minimal 6 karakter)"
          ikon="lock-closed-outline"
          rahasia
          value={password}
          onChangeText={setPassword}
        />
        {!!pesan && <Text style={[u.teks, { color: c.bahaya }]}>{pesan}</Text>}
        <Tombol
          judul={proses ? "Memproses..." : "Buat Akun"}
          onPress={kirim}
          mati={
            proses ||
            !nama.trim() ||
            !email.includes("@") ||
            password.length < 6 ||
            !hpValid
          }
        />
      </Muncul>
    </Halaman>
  );
}
