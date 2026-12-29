import React, { useState } from "react";
import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";

interface ProductImageProps {
  gambarUrl?: string | null;
  namaProduk: string;
  style?: ViewStyle;
}

export function ProductImage({
  gambarUrl,
  namaProduk,
  style,
}: ProductImageProps) {
  const [gagalMuat, setGagalMuat] = useState(false);
  const punyaUrlValid = Boolean(
    gambarUrl && gambarUrl.trim().length > 0 && !gagalMuat,
  );

  if (punyaUrlValid) {
    return (
      <View style={[styles.bingkai, style]}>
        <Image
          source={{ uri: gambarUrl!.trim() }}
          style={styles.gambar}
          resizeMode="cover"
          onError={() => setGagalMuat(true)}
        />
      </View>
    );
  }

  const inisial = namaProduk
    .split(" ")
    .slice(0, 2)
    .map((kata) => kata[0] ?? "")
    .join("")
    .toUpperCase();

  return (
    <View style={[styles.bingkai, styles.fallback, style]}>
      <Text style={styles.inisial}>{inisial || "OB"}</Text>
      <Text style={styles.labelFallback} numberOfLines={1}>
        Tanpa foto
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bingkai: {
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#EAF4FF",
  },
  gambar: {
    width: "100%",
    height: "100%",
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    padding: 6,
  },
  inisial: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1D4ED8",
  },
  labelFallback: {
    fontSize: 11,
    color: "#5B6B8C",
    marginTop: 2,
  },
});
