import React from "react";

import { Image, StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme";

function getInitials(name) {
  if (!name) return "?";

  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";

  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";

  return (first + last).toUpperCase();
}

/**
 * Profile avatar. Shows the Google picture when available and falls back to
 * initials so the UI never renders an empty circle.
 */
export default function Avatar({ uri, name, size = 40, style }) {
  const borderRadius = size / 2;
  const fontSize = Math.round(size * 0.38);

  if (uri) {
    return (
      <Image
        source={{ uri }}
        accessibilityLabel={`${name || "User"} profile picture`}
        style={[
          styles.image,
          {
            width: size,
            height: size,
            borderRadius,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      accessibilityLabel={`${name || "User"} initials`}
      style={[
        styles.fallback,
        {
          width: size,
          height: size,
          borderRadius,
        },
        style,
      ]}
    >
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceMuted,
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
  },
  initials: {
    fontWeight: "700",
    color: colors.primary,
  },
});
