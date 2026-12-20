import React from "react";

import { StyleSheet, Text, View } from "react-native";

import { colors } from "../theme";

const SIZES = {
  sm: { mark: 32, radius: 8, font: 16, title: 15 },
  md: { mark: 40, radius: 10, font: 20, title: 17 },
  lg: { mark: 52, radius: 12, font: 26, title: 20 },
};

/**
 * Product identity: the logo mark plus the wordmark.
 * `compact` renders the mark alone (sidebar / top bar).
 */
export default function Brand({
  size = "md",
  compact = false,
  subtitle,
  style,
}) {
  const scale = SIZES[size] || SIZES.md;

  return (
    <View style={[styles.row, style]}>
      <View
        style={[
          styles.mark,
          {
            width: scale.mark,
            height: scale.mark,
            borderRadius: scale.radius,
          },
        ]}
      >
        <Text style={[styles.markText, { fontSize: scale.font }]}>D</Text>
      </View>

      {!compact ? (
        <View style={styles.textBlock}>
          <Text style={[styles.title, { fontSize: scale.title }]}>
            Domain Auth System
          </Text>

          {subtitle ? (
            <Text style={styles.subtitle}>{subtitle}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  mark: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  markText: {
    fontWeight: "800",
    color: colors.textInverse,
  },
  textBlock: {
    flexShrink: 1,
  },
  title: {
    fontWeight: "700",
    color: colors.text,
    lineHeight: 22,
  },
  subtitle: {
    marginTop: 1,
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.8,
    color: colors.textMuted,
    textTransform: "uppercase",
  },
});
