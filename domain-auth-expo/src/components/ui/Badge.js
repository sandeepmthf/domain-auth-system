import React from "react";

import { StyleSheet, Text, View } from "react-native";

import { colors, radius } from "../../theme";

const TONES = {
  neutral: {
    backgroundColor: colors.neutralSoft,
    borderColor: colors.neutralBorder,
    color: colors.neutral,
    dot: colors.neutral,
  },
  primary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    color: colors.primary,
    dot: colors.primary,
  },
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    color: colors.success,
    dot: colors.success,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    color: colors.danger,
    dot: colors.danger,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    color: colors.warning,
    dot: colors.warning,
  },
};

/**
 * Compact status pill. Used for roles and account status so the same visual
 * language appears on every screen.
 */
export default function Badge({
  label,
  tone = "neutral",
  dot = false,
  style,
  textStyle,
}) {
  const toneStyles = TONES[tone] || TONES.neutral;

  return (
    <View
      accessibilityRole="text"
      style={[styles.badge, toneStyles, style]}
    >
      {dot ? (
        <View style={[styles.dot, { backgroundColor: toneStyles.dot }]} />
      ) : null}

      <Text style={[styles.label, { color: toneStyles.color }, textStyle]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderRadius: radius.full,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
  },
});
