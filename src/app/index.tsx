import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Pilo } from '../lib/art';
import { useAuth } from '../lib/auth';
import { c } from '../lib/theme';
import { Halaman, Input, Muncul, pesanError, Tombol, u } from '../lib/ui';

export default function Masuk() {
  const { user, masuk } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pesan, setPesan] = useState('');
  const [proses, setProses] = useState(false);

  if (user) {
    return <Redirect href={user.role === 'USER' ? '/produk' : user.role === 'ADMIN' ? '/admin' : '/pesanan'} />;
  }

  async function kirim() {
    setProses(true);
    setPesan('');
    try {
      await masuk(email, password);
    } catch (e) {
      setPesan(pesanError(e));
      setProses(false);
    }
  }

  return (
    <Halaman judul="Selamat datang" sub="Apotek, teman sehatmu"
      header={<View style={{ alignItems: 'center' }}><Pilo size={130} lambai /></View>}>
      <Muncul style={u.kartu}>
        <Input label="Email" ikon="mail-outline" value={email} onChangeText={setEmail} placeholder="nama@email.com"
          autoCapitalize="none" keyboardType="email-address" />
        <Input label="Kata sandi" ikon="lock-closed-outline" rahasia value={password} onChangeText={setPassword}
          placeholder="Masukkan kata sandi" />
        {!!pesan && <Text style={[u.teks, { color: c.bahaya }]}>{pesan}</Text>}
        <Tombol judul={proses ? 'Memproses...' : 'Masuk'} onPress={kirim} mati={proses || !email || !password} />
      </Muncul>
      <Muncul urut={1} style={{ gap: 8 }}>
        <Tombol judul="Daftar akun baru" jenis="garis" onPress={() => router.push('/register')} />
        <Tombol judul="Lihat obat tanpa login" jenis="putih" onPress={() => router.push('/produk')} />
      </Muncul>
    </Halaman>
  );
}
