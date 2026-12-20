
import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from "react-native";

export default function DashboardScreen({ user, onLogout }) {
  const name = user?.name || user?.displayName || "User";
  const email = user?.email || "Not available";
  const picture = user?.picture || user?.photoURL;
  const role = user?.role || "User";
  const initial = name.charAt(0).toUpperCase();

  const isAdmin = role === "Admin";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>D</Text>
            </View>

            <View>
              <Text style={styles.brandName}>Domain Auth</Text>
              <Text style={styles.brandSubtitle}>SECURE WORKSPACE</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onLogout}
            activeOpacity={0.8}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeSection}>
          <Text style={styles.eyebrow}>OVERVIEW</Text>

          <Text style={styles.pageTitle}>Dashboard</Text>

          <Text style={styles.pageDescription}>
            Welcome back. Here's your account overview.
          </Text>
        </View>

        {/* Main Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileTop}>
            {picture ? (
              <Image
                source={{ uri: picture }}
                style={styles.avatar}
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarLetter}>{initial}</Text>
              </View>
            )}

            <View style={styles.profileDetails}>
              <Text style={styles.welcomeText}>Welcome back,</Text>
              <Text style={styles.profileName}>{name}</Text>

              <Text style={styles.profileEmail}>{email}</Text>
            </View>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.badgesRow}>
            <View style={styles.verifiedBadge}>
              <View style={styles.greenDot} />
              <Text style={styles.verifiedText}>Authenticated</Text>
            </View>

            <View style={isAdmin ? styles.adminBadge : styles.userBadge}>
              <Text style={isAdmin ? styles.adminText : styles.userText}>
                {role}
              </Text>
            </View>
          </View>
        </View>

        {/* Account Information */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Account Information</Text>
          <Text style={styles.sectionSubtitle}>
            Your registered account details
          </Text>
        </View>

        <View style={styles.infoCard}>
          <InfoRow label="Full Name" value={name} />
          <InfoRow label="Email Address" value={email} />
          <InfoRow label="Organization Domain" value="hbplus.fit" />
          <InfoRow label="Account Role" value={role} last />
        </View>

        {/* Access Information */}
        <View style={styles.accessCard}>
          <View style={styles.accessIcon}>
            <Text style={styles.accessIconText}>✓</Text>
          </View>

          <View style={styles.accessContent}>
            <Text style={styles.accessTitle}>Secure access enabled</Text>
            <Text style={styles.accessDescription}>
              Your account has passed the authentication checks.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Domain Auth System · Secure Workspace
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ label, value, last }) {
  return (
    <View style={[styles.infoRow, last && styles.lastInfoRow]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 55,
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  logo: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "800",
  },

  brandName: {
    fontSize: 17,
    fontWeight: "800",
    color: "#172033",
  },

  brandSubtitle: {
    fontSize: 9,
    fontWeight: "700",
    color: "#94A3B8",
    letterSpacing: 1.5,
    marginTop: 3,
  },

  logoutButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 9,
  },

  logoutText: {
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "700",
  },

  welcomeSection: {
    marginBottom: 25,
  },

  eyebrow: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 10,
  },

  pageTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#172033",
  },

  pageDescription: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
  },

  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 25,
    borderWidth: 1,
    borderColor: "#E8EDF5",
    shadowColor: "#0F172A",
    shadowOpacity: 0.04,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginRight: 18,
  },

  avatarPlaceholder: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 18,
  },

  avatarLetter: {
    fontSize: 30,
    fontWeight: "800",
    color: "#2563EB",
  },

  profileDetails: {
    flex: 1,
  },

  welcomeText: {
    fontSize: 13,
    color: "#64748B",
  },

  profileName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#172033",
    marginTop: 3,
  },

  profileEmail: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },

  profileDivider: {
    height: 1,
    backgroundColor: "#EDF1F6",
    marginVertical: 22,
  },

  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#16A34A",
    marginRight: 7,
  },

  verifiedText: {
    fontSize: 12,
    color: "#15803D",
    fontWeight: "700",
  },

  userBadge: {
    backgroundColor: "#EFF6FF",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  userText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563EB",
  },

  adminBadge: {
    backgroundColor: "#F3E8FF",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },

  adminText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#7E22CE",
  },

  sectionHeader: {
    marginTop: 38,
    marginBottom: 16,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#172033",
  },

  sectionSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },

  infoCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EDF5",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 5,
  },

  infoRow: {
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF1F6",
  },

  lastInfoRow: {
    borderBottomWidth: 0,
  },

  infoLabel: {
    fontSize: 12,
    color: "#94A3B8",
    marginBottom: 7,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },

  accessCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    padding: 18,
    marginTop: 24,
  },

  accessIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 13,
  },

  accessIconText: {
    fontSize: 19,
    fontWeight: "800",
    color: "#2563EB",
  },

  accessContent: {
    flex: 1,
  },

  accessTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1E40AF",
  },

  accessDescription: {
    fontSize: 12,
    color: "#475569",
    marginTop: 4,
  },

  footer: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 35,
  },
});
