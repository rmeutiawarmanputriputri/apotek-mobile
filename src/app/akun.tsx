import { Redirect, router } from 'expo-router';
import { Text, View } from 'react-native';
import { Pilo } from '../lib/art';
import { useAuth } from '../lib/auth';
import { Halaman, Muncul, NavBawah, Tombol, u } from '../lib/ui';

export default function Akun() {
  const { user, keluar } = useAuth();
  if (!user) return <Redirect href="/" />;
  return (
    <Halaman judul="Akun saya" header={<View style={{ alignItems: 'center' }}><Pilo size={110} lambai /></View>}
      bawah={<NavBawah aktif="akun" />}>
      <Muncul style={u.kartu}>
        <Text style={u.nama}>{user.nama}</Text>
        <Text style={u.teks}>{user.email}</Text>
      </Muncul>
      <Tombol ikon="log-out-outline" jenis="bahaya" judul="Keluar"
        onPress={async () => { await keluar(); router.replace('/'); }} />
    </Halaman>
  );
}
