import React from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors, radius } from "../theme";

// Google brand blue. Used only for the sign-in mark so the button is
// immediately recognisable without shipping an icon library.
const GOOGLE_BLUE = "#4285F4";

/**
 * Google OAuth sign-in button.
 * Presentation only — the caller owns the authentication logic.
 */
export default function GoogleButton({
  onPress,
  disabled = false,
  loading = false,
  label = "Continue with Google",
  fullWidth = true,
  style,
}) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <View style={styles.mark}>
          <Text style={styles.markText}>G</Text>
        </View>
      )}

      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
  },
  fullWidth: {
    alignSelf: "stretch",
    width: "100%",
  },
  mark: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  markText: {
    fontSize: 18,
    fontWeight: "700",
    color: GOOGLE_BLUE,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.text,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
});
