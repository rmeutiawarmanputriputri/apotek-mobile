import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { ComponentProps, ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  Alert, Platform, Pressable, RefreshControl, ScrollView, StyleProp, StyleSheet, Text,
  TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient as GradasiSvg, Path, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pilo } from './art';
import { useAuth } from './auth';
import { useKeranjang } from './cart';
import { bayang, c, f, gradasi } from './theme';
import { labelStatus, Status } from './types';

export type Ikon = ComponentProps<typeof Ionicons>['name'];
export const Ikon = Ionicons;

export const getar = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
};

// Semua yang bisa ditekan mengecil sedikit saat disentuh
export function Sentuh({ children, onPress, mati, style, label }: {
  children: ReactNode; onPress?: () => void; mati?: boolean; style?: StyleProp<ViewStyle>; label?: string;
}) {
  const skala = useSharedValue(1);
  const gaya = useAnimatedStyle(() => ({ transform: [{ scale: skala.get() }] }));
  return (
    <Pressable disabled={mati || !onPress} accessibilityLabel={label}
      onPressIn={() => skala.set(withSpring(0.96))} onPressOut={() => skala.set(withSpring(1))}
      onPress={() => { getar(); onPress?.(); }}>
      <Animated.View style={[style, gaya]}>{children}</Animated.View>
    </Pressable>
  );
}

export function Muncul({ children, urut = 0, style }: {
  children: ReactNode; urut?: number; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(Math.min(urut, 8) * 60).duration(380)} style={style}>
      {children}
    </Animated.View>
  );
}

// Kerangka halaman: header gradasi melengkung, isi, dan bilah bawah
export function Halaman({ judul, sub, kembali, kanan, header, bawah, children, muatUlang }: {
  judul: string; sub?: string; kembali?: boolean; kanan?: ReactNode; header?: ReactNode;
  bawah?: ReactNode; children: ReactNode; muatUlang?: () => Promise<unknown> | void;
}) {
  const { top, bottom } = useSafeAreaInsets();
  const [segar, setSegar] = useState(false);
  const idLengkung = `lengkung${useId().replace(/\W/g, '')}`;
  return (
    <View style={{ flex: 1, backgroundColor: c.latar }}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={muatUlang ? (
          <RefreshControl refreshing={segar} tintColor={c.utama}
            onRefresh={async () => { setSegar(true); await muatUlang(); setSegar(false); }} />
        ) : undefined}>
        <LinearGradient colors={gradasi} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ paddingTop: top + 14, paddingHorizontal: 20, paddingBottom: 6 }}>
          <View style={u.baris}>
            {kembali && (
              <Sentuh label="Kembali" style={u.bulat}
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/produk'))}>
                <Ikon name="chevron-back" size={22} color={c.utama} />
              </Sentuh>
            )}
            <View style={{ flex: 1 }}>
              {!!sub && <Text style={u.sub}>{sub}</Text>}
              <Text style={u.judulHeader}>{judul}</Text>
            </View>
            {kanan}
          </View>
          {header}
        </LinearGradient>
        <Svg width="100%" height={28} viewBox="0 0 100 28" preserveAspectRatio="none">
          <Defs>
            <GradasiSvg id={idLengkung} x1="0" y1="0" x2="1" y2="0">
              {gradasi.map((warna, i) => <Stop key={warna} offset={i / 2} stopColor={warna} />)}
            </GradasiSvg>
          </Defs>
          <Path d="M0 0 H100 V4 Q50 40 0 4 Z" fill={`url(#${idLengkung})`} />
        </Svg>
        <View style={{ paddingHorizontal: 16, gap: 12 }}>{children}</View>
      </ScrollView>
      {bawah && <View style={{ paddingHorizontal: 16, paddingBottom: bottom + 10, gap: 8 }}>{bawah}</View>}
    </View>
  );
}

export function NavBawah({ aktif }: { aktif: 'produk' | 'keranjang' | 'pesanan' | 'akun' }) {
  const { user } = useAuth();
  const { jumlah } = useKeranjang();
  const menu: { id: typeof aktif; label: string; ikon: Ikon }[] = [
    { id: 'produk', label: 'Beranda', ikon: 'home' },
    { id: 'keranjang', label: 'Keranjang', ikon: 'bag-handle' },
    { id: 'pesanan', label: 'Pesanan', ikon: 'receipt' },
    { id: 'akun', label: 'Akun', ikon: 'person' },
  ];
  return (
    <View style={[u.nav, bayang]}>
      {menu.map((m) => {
        const pilih = m.id === aktif;
        return (
          <Sentuh key={m.id} label={m.label} style={[u.navItem, pilih && { backgroundColor: c.utama }]}
            onPress={() => !pilih && router.replace(!user && m.id !== 'produk' ? '/' : `/${m.id}`)}>
            <Ikon name={m.ikon} size={20} color={pilih ? '#fff' : c.redup} />
            <Text style={[u.navTeks, pilih && { color: '#fff' }]}>
              {m.label}{m.id === 'keranjang' && jumlah > 0 ? ` (${jumlah})` : ''}
            </Text>
          </Sentuh>
        );
      })}
    </View>
  );
}

export function Tombol({ judul, onPress, jenis = 'utama', mati, ikon }: {
  judul: string; onPress: () => void; jenis?: 'utama' | 'garis' | 'bahaya' | 'putih'; mati?: boolean; ikon?: Ikon;
}) {
  const latar = { utama: c.utama, garis: c.kabut, bahaya: '#FEECEC', putih: '#fff' }[jenis];
  const tinta = { utama: '#fff', garis: c.tua, bahaya: c.bahaya, putih: c.tua }[jenis];
  return (
    <Sentuh onPress={onPress} mati={mati} style={[u.tombol, { backgroundColor: latar, opacity: mati ? 0.45 : 1 }]}>
      {ikon && <Ikon name={ikon} size={18} color={tinta} />}
      <Text style={{ color: tinta, fontFamily: f.judul, fontSize: 15 }}>{judul}</Text>
    </Sentuh>
  );
}

export function Input({ label, ikon, rahasia, ...props }: TextInputProps & {
  label?: string; ikon?: Ikon; rahasia?: boolean;
}) {
  const [lihat, setLihat] = useState(false);
  const [fokus, setFokus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {!!label && <Text style={u.label}>{label}</Text>}
      <View style={[u.kotak, fokus && { borderColor: c.utama }]}>
        {ikon && <Ikon name={ikon} size={18} color={fokus ? c.utama : c.redup} />}
        <TextInput style={u.input} placeholderTextColor="#94A3B8" secureTextEntry={rahasia && !lihat}
          onFocus={() => setFokus(true)} onBlur={() => setFokus(false)} {...props} />
        {rahasia && (
          <Pressable accessibilityLabel="Tampilkan sandi" hitSlop={12} onPress={() => setLihat(!lihat)}>
            <Ikon name={lihat ? 'eye-off-outline' : 'eye-outline'} size={20} color={c.redup} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Pilihan<T extends string>({ opsi, nilai, onPilih }: {
  opsi: { nilai: T; label: string }[]; nilai: T; onPilih: (v: T) => void;
}) {
  return (
    <View style={u.segmen}>
      {opsi.map((o) => (
        <View key={o.nilai} style={{ flex: 1 }}>
          <Sentuh onPress={() => onPilih(o.nilai)}
            style={[u.segmenItem, nilai === o.nilai && [{ backgroundColor: '#fff' }, bayang]]}>
            <Text style={{ fontFamily: f.tebal, fontSize: 13, color: nilai === o.nilai ? c.tua : c.redup }}>{o.label}</Text>
          </Sentuh>
        </View>
      ))}
    </View>
  );
}


const warnaStatus: Record<Status, [string, string]> = {
  PENDING: ['#FEF3C7', c.awas], DIBAYAR: ['#E0E7FF', '#4338CA'], DIPROSES: ['#DBEAFE', c.tua],
  SIAP_DIAMBIL: ['#CCFBF1', '#0F766E'], SIAP_DIANTAR: ['#CFFAFE', '#0E7490'], DIANTAR: ['#E0F2FE', '#0369A1'],
  SELESAI: ['#DCFCE7', c.sukses], DIBATALKAN: ['#FEE2E2', c.bahaya],
};
export function Lencana({ status }: { status: Status }) {
  const [latar, tinta] = warnaStatus[status];
  return (
    <View style={[u.lencana, { backgroundColor: latar }]}>
      <Text style={{ color: tinta, fontFamily: f.tebal, fontSize: 12 }}>{labelStatus[status]}</Text>
    </View>
  );
}

export function Kosong({ judul, teks, children }: { judul: string; teks?: string; children?: ReactNode }) {
  return (
    <Muncul style={{ alignItems: 'center', gap: 8, paddingVertical: 28 }}>
      <Pilo size={110} />
      <Text style={u.nama}>{judul}</Text>
      {!!teks && <Text style={[u.teks, { textAlign: 'center' }]}>{teks}</Text>}
      {children}
    </Muncul>
  );
}

// Muat data saat halaman dibuka, lalu segarkan diam-diam tiap beberapa detik
export function useData<T>(ambil: () => Promise<T>, kunci: string, tiap = 0) {
  const [data, setData] = useState<T | null>(null);
  const [galat, setGalat] = useState('');
  const fungsi = useRef(ambil);
  const terbaru = useRef(0);
  useEffect(() => { fungsi.current = ambil; });
  const muat = useCallback(async () => {
    const nomor = ++terbaru.current;
    try {
      const hasil = await fungsi.current();
      if (nomor !== terbaru.current) return;
      setData(hasil);
      setGalat('');
    } catch (e) {
      if (nomor === terbaru.current) setGalat(pesanError(e));
    }
  }, []);
  useEffect(() => { setData(null); setGalat(''); }, [kunci]);
  useFocusEffect(
    useCallback(() => {
      muat();
      if (!tiap) return;
      const jam = setInterval(muat, tiap);
      return () => clearInterval(jam);
    }, [muat, tiap, kunci]),
  );
  return { data, galat, muat };
}

export function beriTahu(pesan: string) {
  if (Platform.OS === 'web') window.alert(pesan);
  else Alert.alert('Apotek', pesan);
}
export function tanya(pesan: string, ya: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(pesan)) ya();
  } else {
    Alert.alert('Konfirmasi', pesan, [{ text: 'Batal', style: 'cancel' }, { text: 'Ya', onPress: ya }]);
  }
}
export const pesanError = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan');

export const u = StyleSheet.create({
  baris: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  antara: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sub: { color: '#E0EEFF', fontFamily: f.biasa, fontSize: 13 },
  judulHeader: { color: '#fff', fontFamily: f.judul, fontSize: 22 },
  bulat: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  kartu: { backgroundColor: '#fff', borderRadius: 20, padding: 16, gap: 8, ...bayang },
  nama: { fontFamily: f.judul, fontSize: 15, color: c.teks },
  teks: { fontFamily: f.biasa, fontSize: 13, color: c.redup },
  label: { fontFamily: f.tebal, fontSize: 13, color: c.teks },
  harga: { fontFamily: f.judul, fontSize: 16, color: c.utama },
  kotak: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1.5, borderColor: c.garis, borderRadius: 14, paddingHorizontal: 14 },
  input: { flex: 1, minHeight: 48, fontFamily: f.biasa, color: c.teks, ...(Platform.OS === 'web' && { outlineStyle: 'none' as never }) },
  tombol: { flexDirection: 'row', gap: 8, minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  segmen: { flexDirection: 'row', backgroundColor: c.kabut, borderRadius: 14, padding: 4, gap: 4 },
  segmenItem: { minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  lencana: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  nav: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 22, padding: 6, gap: 4, justifyContent: 'space-between' },
  navItem: { minWidth: 72, minHeight: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  navTeks: { fontFamily: f.tebal, fontSize: 11, color: c.redup },
});
