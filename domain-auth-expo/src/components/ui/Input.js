import React from "react";

import { StyleSheet, Text, TextInput, View } from "react-native";

import { colors, radius } from "../../theme";

/**
 * Labelled text input with an optional error message.
 * Keeps focus/placeholder/error styling consistent everywhere it is used.
 */
export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  autoFocus = false,
  autoCapitalize = "none",
  autoCorrect = false,
  returnKeyType = "search",
  onSubmitEditing,
  accessibilityLabel,
  style,
}) {
  const hasError = Boolean(error);

  return (
    <View style={style}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoFocus={autoFocus}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        accessibilityLabel={accessibilityLabel || label || placeholder}
        style={[
          styles.input,
          hasError && styles.inputError,
        ]}
      />

      {hasError ? (
        <Text style={styles.error}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helper}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    minHeight: 42,
  },
  inputError: {
    borderColor: colors.dangerBorder,
  },
  error: {
    marginTop: 6,
    fontSize: 12,
    color: colors.danger,
  },
  helper: {
    marginTop: 6,
    fontSize: 12,
    color: colors.textMuted,
  },
});
