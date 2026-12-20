import React from "react";

import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors } from "../../theme";

/**
 * Centred loading indicator with an optional label.
 * Used while data is being fetched so screens never flash empty.
 */
export default function LoadingState({
  label = "Loading...",
  size = "large",
  style,
}) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[styles.container, style]}
    >
      <ActivityIndicator size={size} color={colors.primary} />

      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 12,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
