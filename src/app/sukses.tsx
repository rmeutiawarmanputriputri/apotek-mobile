import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { Pilo } from '../lib/art';
import { gradasi } from '../lib/theme';
import { getar, Tombol, u } from '../lib/ui';

export default function Sukses() {
  const { id } = useLocalSearchParams<{ id: string }>();
  useEffect(() => { getar(); }, []);
  return (
    <LinearGradient colors={gradasi} style={g.layar}>
      <Animated.View entering={ZoomIn.springify()}><Pilo size={170} lambai /></Animated.View>
      <Animated.View entering={FadeInUp.delay(250)} style={[u.kartu, g.kartu]}>
        <Text style={[u.nama, { fontSize: 20, textAlign: 'center' }]}>Pesanan diterima!</Text>
        <Text style={[u.teks, { textAlign: 'center' }]}>
          Kami akan menyiapkan obatmu dengan penuh perhatian. Semoga lekas sehat.
        </Text>
        <View style={{ gap: 8 }}>
          <Tombol judul="Lihat perjalanan obat"
            onPress={() => router.replace({ pathname: '/pesanan/[id]', params: { id } })} />
          <Tombol judul="Kembali ke beranda" jenis="garis" onPress={() => router.replace('/produk')} />
        </View>
      </Animated.View>
    </LinearGradient>
  );
}

const g = StyleSheet.create({
  layar: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 },
  kartu: { alignSelf: 'stretch', gap: 12 },
});
