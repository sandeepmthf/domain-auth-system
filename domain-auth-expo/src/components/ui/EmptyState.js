import React from "react";

import { StyleSheet, Text, View } from "react-native";

import Button from "./Button";
import { colors, radius } from "../../theme";

/**
 * Empty / no-results state. Shown when a list is empty or a search returns
 * nothing, with an optional recovery action.
 */
export default function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.mark}>
        <View style={styles.markInner} />
      </View>

      {title ? <Text style={styles.title}>{title}</Text> : null}

      {description ? (
        <Text style={styles.description}>{description}</Text>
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
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  mark: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  markInner: {
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.borderStrong,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
    textAlign: "center",
  },
  description: {
    marginTop: 4,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: 19,
    maxWidth: 320,
  },
  action: {
    marginTop: 16,
  },
});
