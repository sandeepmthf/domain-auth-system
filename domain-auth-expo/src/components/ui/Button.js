import React from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";

import { colors, radius } from "../../theme";

const VARIANTS = {
  primary: {
    container: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    label: { color: colors.textInverse },
    spinner: colors.textInverse,
  },
  secondary: {
    container: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    label: { color: colors.text },
    spinner: colors.textSecondary,
  },
  ghost: {
    container: {
      backgroundColor: "transparent",
      borderColor: "transparent",
    },
    label: { color: colors.textSecondary },
    spinner: colors.textSecondary,
  },
  danger: {
    container: {
      backgroundColor: colors.dangerSoft,
      borderColor: colors.dangerBorder,
    },
    label: { color: colors.danger },
    spinner: colors.danger,
  },
};

const SIZES = {
  sm: {
    container: { paddingVertical: 7, paddingHorizontal: 12 },
    label: { fontSize: 13 },
  },
  md: {
    container: { paddingVertical: 10, paddingHorizontal: 16 },
    label: { fontSize: 14 },
  },
  lg: {
    container: { paddingVertical: 13, paddingHorizontal: 20 },
    label: { fontSize: 15 },
  },
};

/**
 * Shared button. Supports the four visual variants used across the app plus
 * a loading state, so callers never duplicate press/disabled styling.
 */
export default function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  accessibilityLabel,
}) {
  const variantStyles = VARIANTS[variant] || VARIANTS.primary;
  const sizeStyles = SIZES[size] || SIZES.md;
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles.container,
        sizeStyles.container,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variantStyles.spinner.color}
        />
      ) : (
        <Text
          numberOfLines={1}
          style={[styles.label, variantStyles.label, sizeStyles.label]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: radius.md,
    minHeight: 38,
  },
  label: {
    fontWeight: "600",
  },
  fullWidth: {
    alignSelf: "stretch",
    width: "100%",
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
});
