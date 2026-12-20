import React from "react";

import { StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows } from "../../theme";

const ACCENTS = {
  neutral: colors.borderStrong,
  primary: colors.primary,
  success: colors.success,
  danger: colors.danger,
  warning: colors.warning,
};

/**
 * Single metric tile for the admin overview.
 * Values are always derived from real API data by the caller.
 */
export default function StatCard({
  label,
  value,
  description,
  tone = "neutral",
  style,
}) {
  const accent = ACCENTS[tone] || ACCENTS.neutral;

  return (
    <View style={[styles.card, style]}>
      <View style={[styles.accent, { backgroundColor: accent }]} />

      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>

      <Text style={styles.value} numberOfLines={1}>
        {value}
      </Text>

      {description ? (
        <Text style={styles.description} numberOfLines={2}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: 0,
    flexGrow: 1,
    minWidth: 150,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 18,
    ...shadows.card,
  },
  accent: {
    width: 28,
    height: 3,
    borderRadius: 2,
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  value: {
    marginTop: 6,
    fontSize: 28,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 34,
  },
  description: {
    marginTop: 4,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
});
