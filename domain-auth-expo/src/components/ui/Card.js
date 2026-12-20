import React from "react";

import { StyleSheet, Text, View } from "react-native";

import { colors, radius, shadows, spacing } from "../../theme";

/**
 * Surface container used for every panel in the app.
 * Pass `title`/`description` for a standard section header, or supply
 * `headerRight` for inline controls.
 */
export default function Card({
  children,
  title,
  description,
  headerRight,
  padded = true,
  style,
  bodyStyle,
}) {
  const hasHeader = Boolean(title || description || headerRight);

  return (
    <View style={[styles.card, style]}>
      {hasHeader ? (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title ? <Text style={styles.title}>{title}</Text> : null}

            {description ? (
              <Text style={styles.description}>{description}</Text>
            ) : null}
          </View>

          {headerRight ? (
            <View style={styles.headerRight}>{headerRight}</View>
          ) : null}
        </View>
      ) : null}

      <View style={[padded && styles.padded, bodyStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    ...shadows.card,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  description: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  padded: {
    padding: spacing.xl,
  },
});
