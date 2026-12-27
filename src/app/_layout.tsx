import {
  PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold, useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import { Pilo } from '../lib/art';
import { AuthProvider, useAuth } from '../lib/auth';
import { CartProvider } from '../lib/cart';
import { f, gradasi } from '../lib/theme';

function Navigasi() {
  const { siap, user } = useAuth();
  const [font, galatFont] = useFonts({
    PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold,
  });
  const [pembuka, setPembuka] = useState(true);
  useEffect(() => {
    const jam = setTimeout(() => setPembuka(false), 1600);
    return () => clearTimeout(jam);
  }, []);

  if (!siap || !(font || galatFont)) return null;
  return (
    <CartProvider key={user?.id ?? 'tamu'}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }} />
      {pembuka && (
        <Animated.View exiting={FadeOut.duration(400)} style={StyleSheet.absoluteFill}>
          <LinearGradient colors={gradasi} style={g.pembuka}>
            <Animated.View entering={ZoomIn.duration(600)}><Pilo size={160} lambai /></Animated.View>
            <Text style={g.nama}>Apotek</Text>
            <Text style={g.sapa}>Teman sehat di dekatmu</Text>
          </LinearGradient>
        </Animated.View>
      )}
    </CartProvider>
  );
}

export default function Layout() {
  return (
    <AuthProvider>
      <Navigasi />
    </AuthProvider>
  );
}

const g = StyleSheet.create({
  pembuka: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  nama: { color: '#fff', fontSize: 34, fontFamily: f.judul },
  sapa: { color: '#E0EEFF', fontFamily: f.biasa },
});
