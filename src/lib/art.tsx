import { useEffect } from 'react';
import Animated, {
  Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { c } from './theme';

// Pilo, maskot kapsul. Melayang pelan dan bisa melambai.
export function Pilo({ size = 96, lambai = false }: { size?: number; lambai?: boolean }) {
  const naik = useSharedValue(0);
  useEffect(() => {
    const lembut = { duration: 1400, easing: Easing.inOut(Easing.sin) };
    naik.set(withRepeat(withSequence(withTiming(-6, lembut), withTiming(0, lembut)), -1));
  }, [naik]);
  const gaya = useAnimatedStyle(() => ({ transform: [{ translateY: naik.get() }] }));

  return (
    <Animated.View style={gaya}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Ellipse cx="50" cy="95" rx="22" ry="4" fill="#0B2A6B" opacity="0.12" />
        <Path d="M25 55 Q14 62 17 72" stroke={c.navy} strokeWidth="4" strokeLinecap="round" fill="none" />
        <Path d={lambai ? 'M75 52 Q90 46 88 30' : 'M75 55 Q86 62 83 72'} stroke={c.navy} strokeWidth="4"
          strokeLinecap="round" fill="none" />
        <Rect x="25" y="8" width="50" height="82" rx="25" fill="#FFFFFF" stroke={c.navy} strokeWidth="3" />
        <Path d="M26.5 45 V33 a23.500 23.500 0 0 1 47 0 V45 Z" fill="#3B82F6" />
        <Path d="M26.500 45 H73.500" stroke={c.navy} strokeWidth="3" />
        <Ellipse cx="38" cy="22" rx="4" ry="8" fill="#FFFFFF" opacity="0.55" />
        <Circle cx="41" cy="58" r="3.500" fill={c.navy} />
        <Circle cx="59" cy="58" r="3.500" fill={c.navy} />
        <Path d="M43 67 Q50 74 57 67" stroke={c.navy} strokeWidth="3" strokeLinecap="round" fill="none" />
        <Ellipse cx="34" cy="65" rx="4" ry="2.500" fill="#F9A8D4" />
        <Ellipse cx="66" cy="65" rx="4" ry="2.500" fill="#F9A8D4" />
      </Svg>
    </Animated.View>
  );
}

// Ilustrasi bentuk obat, dipilih dari nama produk
export function GambarObat({ nama, size = 80 }: { nama: string; size?: number }) {
  const n = nama.toLowerCase();
  const bentuk = /sirup|syrup|obh/.test(n) ? 'sirup' : /vitamin|botol/.test(n) ? 'botol'
    : /antasida|kunyah|tablet/.test(n) ? 'tablet' : 'strip';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Ellipse cx="50" cy="90" rx="28" ry="4" fill="#0B2A6B" opacity="0.10" />
      {bentuk === 'strip' && (
        <G transform="rotate(-12 50 50)">
          <Rect x="27" y="14" width="46" height="70" rx="8" fill="#FFFFFF" stroke={c.langit} strokeWidth="2" />
          {[28, 49, 70].map((y) => [40, 60].map((x) => (
            <G key={`${x}-${y}`}>
              <Circle cx={x} cy={y} r="8" fill="#3B82F6" />
              <Circle cx={x - 2.5} cy={y - 2.5} r="2.500" fill="#FFFFFF" opacity="0.7" />
            </G>
          )))}
        </G>
      )}
      {bentuk === 'botol' && (
        <G>
          <Rect x="36" y="12" width="28" height="14" rx="4" fill={c.tua} />
          <Rect x="28" y="24" width="44" height="64" rx="12" fill="#FFFFFF" stroke={c.langit} strokeWidth="2" />
          <Rect x="28" y="42" width="44" height="28" fill="#FDBA74" />
          <Circle cx="50" cy="56" r="10" fill="#FFFFFF" />
          <Path d="M54 52 a6 6 0 1 0 0 8" stroke="#EA580C" strokeWidth="3" fill="none" strokeLinecap="round" />
        </G>
      )}
      {bentuk === 'sirup' && (
        <G>
          <Rect x="40" y="10" width="20" height="14" rx="3" fill="#FFFFFF" stroke={c.langit} strokeWidth="2" />
          <Path d="M40 24 h20 v8 q12 6 12 18 v32 q0 7 -7 7 h-30 q-7 0 -7 -7 v-32 q0 -12 12 -18 z" fill={c.navy} />
          <Rect x="31" y="52" width="38" height="24" rx="3" fill="#FFFFFF" />
          <Path d="M38 61 h24 M42 68 h16" stroke={c.utama} strokeWidth="3" strokeLinecap="round" />
        </G>
      )}
      {bentuk === 'tablet' && (
        <G>
          <Circle cx="38" cy="58" r="22" fill="#FFFFFF" stroke={c.langit} strokeWidth="2" />
          <Path d="M24 72 L52 44" stroke={c.langit} strokeWidth="3" />
          <Circle cx="65" cy="42" r="20" fill="#5EEAD4" />
          <Path d="M52 55 L78 29" stroke="#FFFFFF" strokeWidth="3" />
        </G>
      )}
    </Svg>
  );
}
