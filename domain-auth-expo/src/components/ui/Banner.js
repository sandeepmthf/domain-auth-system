import React from "react";

import { StyleSheet, Text, View } from "react-native";

import Button from "./Button";
import { colors, radius } from "../../theme";

const TONES = {
  info: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
    title: colors.primary,
    message: colors.textSecondary,
    dot: colors.primary,
  },
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successBorder,
    title: colors.success,
    message: colors.textSecondary,
    dot: colors.success,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
    title: colors.warning,
    message: colors.textSecondary,
    dot: colors.warning,
  },
  error: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
    title: colors.danger,
    message: colors.textSecondary,
    dot: colors.danger,
  },
};

/**
 * Inline message banner. Used for authentication errors, load failures and
 * confirmations so feedback always appears in the same place and style.
 */
export default function Banner({
  tone = "info",
  title,
  message,
  actionLabel,
  onAction,
  style,
}) {
  const toneStyles = TONES[tone] || TONES.info;

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.banner, toneStyles, style]}
    >
      <View style={[styles.dot, { backgroundColor: toneStyles.dot }]} />

      <View style={styles.content}>
        {title ? (
          <Text style={[styles.title, { color: toneStyles.title }]}>
            {title}
          </Text>
        ) : null}

        {message ? (
          <Text style={[styles.message, { color: toneStyles.message }]}>
            {message}
          </Text>
        ) : null}

        {actionLabel && onAction ? (
          <Button
            title={actionLabel}
            onPress={onAction}
            variant="secondary"
            size="sm"
            style={styles.action}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
  },
  message: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 19,
  },
  action: {
    marginTop: 10,
    alignSelf: "flex-start",
  },
});
