import React from "react";

import { StyleSheet, Text, View } from "react-native";

import AppShell from "../components/layout/AppShell";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import { colors, spacing } from "../theme";

const NAV_ITEMS = [{ id: "overview", label: "Overview" }];

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Manual formatter: Hermes has limited Intl support, so avoid toLocaleDateString.
function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

function firstName(name) {
  if (!name) return "";
  return String(name).trim().split(/\s+/)[0];
}

function DetailRow({ label, value, last = false }) {
  return (
    <View style={[styles.detailRow, last && styles.detailRowLast]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

/**
 * User dashboard.
 *
 * Read-only view of the account returned by the backend. There is no
 * client-side authorisation here — the role and status shown are whatever the
 * API authorised for this session.
 */
export default function DashboardScreen({ user, onLogout }) {
  const isAdmin = user?.role === "Admin";
  const isActive = Boolean(user?.isActive);

  return (
    <AppShell
      navItems={NAV_ITEMS}
      activeNav="overview"
      onNavChange={() => {}}
      title="Dashboard"
      subtitle="Your account overview"
      user={user}
      onLogout={onLogout}
    >
      <View>
        <Text style={styles.welcomeTitle}>
          Welcome back{firstName(user?.name) ? `, ${firstName(user?.name)}` : ""}
        </Text>

        <Text style={styles.welcomeSubtitle}>
          Here is a summary of your organization account.
        </Text>
      </View>

      <Card>
        <View style={styles.profile}>
          <Avatar uri={user?.picture} name={user?.name} size={64} />

          <View style={styles.profileText}>
            <Text style={styles.profileName} numberOfLines={1}>
              {user?.name || "Account"}
            </Text>

            <Text style={styles.profileEmail} numberOfLines={1}>
              {user?.email}
            </Text>

            <View style={styles.profileBadges}>
              <Badge label={user?.role || "User"} tone={isAdmin ? "primary" : "neutral"} />

              <Badge
                label={isActive ? "Active" : "Inactive"}
                tone={isActive ? "success" : "danger"}
                dot
              />
            </View>
          </View>
        </View>
      </Card>

      <Card title="Account information" description="Details recorded for your account">
        <View>
          <DetailRow label="Email address" value={user?.email || "—"} />
          <DetailRow label="Assigned role" value={user?.role || "—"} />
          <DetailRow
            label="Account status"
            value={isActive ? "Active" : "Inactive"}
          />
          <DetailRow
            label="Member since"
            value={formatDate(user?.createdAt)}
            last
          />
        </View>
      </Card>

      <Card title="Access" description="How your session is protected">
        <View style={styles.accessRow}>
          <View style={styles.accessDot} />

          <View style={styles.accessText}>
            <Text style={styles.accessTitle}>Secure session active</Text>

            <Text style={styles.accessDescription}>
              Your identity is verified on every request by the organization
              backend. Access is limited to verified accounts on the allowed
              domain.
            </Text>
          </View>
        </View>
      </Card>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  welcomeTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 28,
  },
  welcomeSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textSecondary,
  },

  profile: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  profileText: {
    flex: 1,
    minWidth: 0,
    gap: 6,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: colors.textMuted,
  },
  profileBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  detailRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  detailValue: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    textAlign: "right",
  },

  accessRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  accessDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
    marginTop: 6,
  },
  accessText: {
    flex: 1,
  },
  accessTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  accessDescription: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
  },
});
