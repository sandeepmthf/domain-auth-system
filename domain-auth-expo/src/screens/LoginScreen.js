import React from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Brand from "../components/Brand";
import GoogleButton from "../components/GoogleButton";
import Banner from "../components/ui/Banner";
import { colors, radius, spacing } from "../theme";

const ALLOWED_DOMAIN = "@hbplus.fit";

/**
 * Login screen.
 *
 * Presentation only: every authentication decision is made by Firebase and
 * the backend. The unauthorized-domain message is rendered verbatim from the
 * API response and is never rewritten here.
 */
export default function LoginScreen({
  onLogin,
  loading = false,
  error = "",
  disabled = false,
  disabledReason = "",
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.wrapper}>
        <View style={styles.brandBlock}>
          <Brand size="lg" />
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Welcome Back</Text>

          <Text style={styles.subtitle}>
            Sign in using your official organization account.
          </Text>

          <GoogleButton
            onPress={onLogin}
            loading={loading}
            disabled={disabled}
            label={loading ? "Signing in..." : "Continue with Google"}
          />

          {disabled && disabledReason ? (
            <Text style={styles.disabledNote}>{disabledReason}</Text>
          ) : null}

          <View style={styles.divider} />

          <View style={styles.domainRow}>
            <View style={styles.domainDot} />

            <Text style={styles.domainText}>
              Only {ALLOWED_DOMAIN} accounts are allowed
            </Text>
          </View>

          {error ? (
            <Banner tone="error" message={error} style={styles.errorBanner} />
          ) : null}

          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Private and secure</Text>

            <Text style={styles.noticeText}>
              Authentication is handled by Firebase. Your password is never
              shared with or stored by this application, and access is limited
              to verified organization accounts.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Domain Auth System · Secure workspace
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    backgroundColor: colors.background,
  },
  wrapper: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xl,
  },
  brandBlock: {
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xl,
    shadowColor: "#0F172A",
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 30,
  },
  subtitle: {
    marginTop: 6,
    marginBottom: spacing.xl,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },
  disabledNote: {
    marginTop: spacing.sm,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: "center",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  domainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  domainDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  domainText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  errorBanner: {
    marginTop: spacing.lg,
  },
  notice: {
    marginTop: spacing.lg,
    padding: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: 4,
  },
  noticeText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  footer: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
