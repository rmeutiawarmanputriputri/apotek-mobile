import { Redirect, router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { api } from "../lib/api";
import { Pilo } from "../lib/art";
import { useAuth } from "../lib/auth";
import { User } from "../lib/types";
import { Halaman, Muncul, NavBawah, Tombol, u } from "../lib/ui";

export default function Akun() {
  const { user, keluar } = useAuth();
  const [profil, setProfil] = useState<User | null>(user ?? null);

  useEffect(() => {
    if (!user) return;
    setProfil(user);
    api<User>("/api/auth/me")
      .then((me) => {
        if (me) setProfil((prev) => ({ ...(prev ?? user), ...me }));
      })
      .catch(() => {
        // Tetap gunakan data sesi lokal bila endpoint /api/auth/me tidak mengembalikan perubahan
      });
  }, [user]);

  if (!user) return <Redirect href="/" />;

  const info = profil ?? user;

  return (
    <Halaman
      judul="Akun saya"
      header={
        <View style={{ alignItems: "center" }}>
          <Pilo size={110} lambai />
        </View>
      }
      bawah={<NavBawah aktif="akun" />}
    >
      <Muncul style={u.kartu}>
        <Text style={u.nama}>{info.nama}</Text>
        <Text style={u.teks}>{info.email}</Text>
        {!!info.nomorHp && <Text style={u.teks}>HP: {info.nomorHp}</Text>}
      </Muncul>
      <Tombol
        ikon="log-out-outline"
        jenis="bahaya"
        judul="Keluar"
        onPress={async () => {
          await keluar();
          router.replace("/");
        }}
      />
    </Halaman>
  );
}
