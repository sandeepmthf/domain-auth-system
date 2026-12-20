
import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";

import {
  fetchAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../services/adminService";

export default function AdminDashboard({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const loadUsers = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetchAllUsers();
      setUsers(response.users || []);
    } catch (err) {
      setError(err.message || "Unable to load users.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  // Dashboard statistics
  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((item) => item.isActive).length,
      inactive: users.filter((item) => !item.isActive).length,
      admins: users.filter((item) => item.role === "Admin").length,
    };
  }, [users]);

  // Search and filter registered users
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((item) => {
      const matchesSearch =
        !query ||
        item.name?.toLowerCase().includes(query) ||
        item.email?.toLowerCase().includes(query);

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && item.isActive) ||
        (filter === "Inactive" && !item.isActive) ||
        (filter === "Admins" && item.role === "Admin") ||
        (filter === "Users" && item.role === "User");

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  const showMessage = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Change a user's role
  const handleRoleChange = async (targetUser, newRole) => {
    if (targetUser.role === newRole) return;

    const performUpdate = async () => {
      try {
        setUpdatingUserId(targetUser._id);

        const response = await updateUserRole(
          targetUser._id,
          newRole
        );

        setUsers((previousUsers) =>
          previousUsers.map((item) =>
            item._id === targetUser._id
              ? response.user
              : item
          )
        );

        showMessage(
          "Role updated",
          `${targetUser.name}'s role is now ${newRole}.`
        );
      } catch (err) {
        showMessage("Update failed", err.message);
      } finally {
        setUpdatingUserId(null);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Change ${targetUser.name}'s role to ${newRole}?`
      );

      if (confirmed) await performUpdate();
    } else {
      Alert.alert(
        "Change user role",
        `Change ${targetUser.name}'s role to ${newRole}?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Confirm",
            onPress: performUpdate,
          },
        ]
      );
    }
  };

  // Activate or deactivate an account
  const handleStatusChange = async (targetUser) => {
    const newStatus = !targetUser.isActive;

    const action = newStatus ? "activate" : "deactivate";

    const performUpdate = async () => {
      try {
        setUpdatingUserId(targetUser._id);

        const response = await updateUserStatus(
          targetUser._id,
          newStatus
        );

        setUsers((previousUsers) =>
          previousUsers.map((item) =>
            item._id === targetUser._id
              ? response.user
              : item
          )
        );

        showMessage(
          "Account updated",
          `${targetUser.name}'s account has been ${newStatus ? "activated" : "deactivated"}.`
        );
      } catch (err) {
        showMessage("Update failed", err.message);
      } finally {
        setUpdatingUserId(null);
      }
    };

    if (Platform.OS === "web") {
      const confirmed = window.confirm(
        `Are you sure you want to ${action} ${targetUser.name}'s account?`
      );

      if (confirmed) await performUpdate();
    } else {
      Alert.alert(
        `${newStatus ? "Activate" : "Deactivate"} account`,
        `Are you sure you want to ${action} ${targetUser.name}'s account?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Confirm",
            style: newStatus ? "default" : "destructive",
            onPress: performUpdate,
          },
        ]
      );
    }
  };

  const initial = (name) =>
    (name || "U").charAt(0).toUpperCase();

  const renderStatCard = (title, value, description, color) => (
    <View style={styles.statCard} key={title}>
      <View style={[styles.statIcon, { backgroundColor: color + "15" }]}>
        <View style={[styles.statDot, { backgroundColor: color }]} />
      </View>

      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={styles.statDescription}>{description}</Text>
    </View>
  );

  const renderUser = (item) => {
    const isUpdating = updatingUserId === item._id;

    return (
      <View style={styles.userCard} key={item._id}>
        <View style={styles.userTop}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {initial(item.name)}
            </Text>
          </View>

          <View style={styles.userDetails}>
            <Text style={styles.userName} numberOfLines={1}>
              {item.name || "Unknown User"}
            </Text>

            <Text style={styles.userEmail} numberOfLines={1}>
              {item.email}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              item.isActive
                ? styles.activeBadge
                : styles.inactiveBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.isActive
                  ? styles.activeText
                  : styles.inactiveText,
              ]}
            >
              {item.isActive ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        <View style={styles.userDivider} />

        <View style={styles.userActions}>
          <View>
            <Text style={styles.actionLabel}>ACCOUNT ROLE</Text>

            <View
              style={[
                styles.roleBadge,
                item.role === "Admin"
                  ? styles.adminRoleBadge
                  : styles.userRoleBadge,
              ]}
            >
              <Text
                style={[
                  styles.roleText,
                  item.role === "Admin"
                    ? styles.adminRoleText
                    : styles.userRoleText,
                ]}
              >
                {item.role}
              </Text>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.roleButton}
              disabled={isUpdating}
              onPress={() =>
                handleRoleChange(
                  item,
                  item.role === "Admin" ? "User" : "Admin"
                )
              }
            >
              <Text style={styles.roleButtonText}>
                {item.role === "Admin"
                  ? "Make User"
                  : "Make Admin"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.statusButton,
                item.isActive
                  ? styles.deactivateButton
                  : styles.activateButton,
              ]}
              disabled={isUpdating}
              onPress={() => handleStatusChange(item)}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  item.isActive
                    ? styles.deactivateText
                    : styles.activateText,
                ]}
              >
                {isUpdating
                  ? "Updating..."
                  : item.isActive
                    ? "Deactivate"
                    : "Activate"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8FAFC"
      />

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
              <Text style={styles.brandSubtitle}>
                ADMINISTRATION
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={onLogout}
          >
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* Welcome */}
        <View style={styles.welcomeSection}>
          <Text style={styles.eyebrow}>ADMINISTRATION</Text>
          <Text style={styles.pageTitle}>Admin Dashboard</Text>

          <Text style={styles.pageDescription}>
            Manage registered users and organization access.
          </Text>
        </View>

        {/* Admin Profile */}
        <View style={styles.adminWelcomeCard}>
          <View style={styles.adminWelcomeIcon}>
            <Text style={styles.adminWelcomeIconText}>A</Text>
          </View>

          <View style={styles.adminWelcomeDetails}>
            <Text style={styles.adminWelcomeTitle}>
              Welcome, {user?.name || "Administrator"}
            </Text>
            <Text style={styles.adminWelcomeEmail}>
              {user?.email}
            </Text>
          </View>

          <View style={styles.adminLabel}>
            <Text style={styles.adminLabelText}>ADMIN</Text>
          </View>
        </View>

        {/* Statistics */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Organization Overview
          </Text>
          <Text style={styles.sectionSubtitle}>
            Current registered account statistics
          </Text>
        </View>

        {loading ? (
          <View style={styles.centerLoader}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loaderText}>
              Loading organization data...
            </Text>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              {renderStatCard(
                "Total Users",
                stats.total,
                "Registered accounts",
                "#2563EB"
              )}

              {renderStatCard(
                "Active Users",
                stats.active,
                "Enabled accounts",
                "#16A34A"
              )}

              {renderStatCard(
                "Inactive Users",
                stats.inactive,
                "Disabled accounts",
                "#DC2626"
              )}

              {renderStatCard(
                "Administrators",
                stats.admins,
                "Admin accounts",
                "#9333EA"
              )}
            </View>

            {/* User Management */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                User Management
              </Text>

              <Text style={styles.sectionSubtitle}>
                Search, manage roles and control account access.
              </Text>
            </View>

            <View style={styles.managementCard}>
              <View style={styles.searchBox}>
                <Text style={styles.searchIcon}>⌕</Text>

                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by name or email..."
                  placeholderTextColor="#94A3B8"
                  value={search}
                  onChangeText={setSearch}
                  autoCapitalize="none"
                />

                {search.length > 0 && (
                  <TouchableOpacity onPress={() => setSearch("")}>
                    <Text style={styles.clearSearch}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterContainer}
              >
                {["All", "Active", "Inactive", "Admins", "Users"].map(
                  (item) => (
                    <TouchableOpacity
                      key={item}
                      style={[
                        styles.filterButton,
                        filter === item && styles.selectedFilter,
                      ]}
                      onPress={() => setFilter(item)}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          filter === item && styles.selectedFilterText,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </ScrollView>

              <View style={styles.listHeader}>
                <Text style={styles.listTitle}>
                  Registered Accounts
                </Text>

                <TouchableOpacity
                  style={styles.refreshButton}
                  onPress={() => loadUsers(true)}
                  disabled={refreshing}
                >
                  {refreshing ? (
                    <ActivityIndicator
                      size="small"
                      color="#2563EB"
                    />
                  ) : (
                    <Text style={styles.refreshText}>
                      Refresh
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

              {error ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{error}</Text>

                  <TouchableOpacity
                    style={styles.retryButton}
                    onPress={() => loadUsers()}
                  >
                    <Text style={styles.retryText}>Try again</Text>
                  </TouchableOpacity>
                </View>
              ) : filteredUsers.length === 0 ? (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyTitle}>
                    No users found
                  </Text>

                  <Text style={styles.emptyDescription}>
                    Try changing your search or filter.
                  </Text>
                </View>
              ) : (
                filteredUsers.map(renderUser)
              )}

              <Text style={styles.resultCount}>
                Showing {filteredUsers.length} of {users.length} accounts
              </Text>
            </View>
          </>
        )}

        <Text style={styles.footer}>
          Domain Auth System · Secure Administration
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },

  scrollContent: {
    width: "100%",
    maxWidth: 1100,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 45,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 45,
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
    marginBottom: 24,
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

  adminWelcomeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8EDF5",
  },

  adminWelcomeIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#F3E8FF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  adminWelcomeIconText: {
    color: "#7E22CE",
    fontSize: 23,
    fontWeight: "800",
  },

  adminWelcomeDetails: {
    flex: 1,
  },

  adminWelcomeTitle: {
    color: "#172033",
    fontSize: 15,
    fontWeight: "800",
  },

  adminWelcomeEmail: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 5,
  },

  adminLabel: {
    backgroundColor: "#F3E8FF",
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  adminLabelText: {
    color: "#7E22CE",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },

  sectionHeader: {
    marginTop: 35,
    marginBottom: 17,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#172033",
  },

  sectionSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 5,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
  },

  statCard: {
    flexGrow: 1,
    flexBasis: 210,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EDF5",
    borderRadius: 16,
    padding: 20,
    minHeight: 155,
  },

  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  statDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  statValue: {
    fontSize: 27,
    fontWeight: "800",
    color: "#172033",
  },

  statTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginTop: 4,
  },

  statDescription: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 5,
  },

  managementCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E8EDF5",
    borderRadius: 16,
    padding: 20,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 13,
    height: 46,
  },

  searchIcon: {
    fontSize: 24,
    color: "#64748B",
    marginRight: 10,
  },

  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#172033",
    outlineStyle: "none",
  },

  clearSearch: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },

  filterContainer: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 17,
  },

  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },

  selectedFilter: {
    backgroundColor: "#2563EB",
  },

  filterText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "700",
  },

  selectedFilterText: {
    color: "#FFFFFF",
  },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#EDF1F6",
  },

  listTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172033",
  },

  refreshButton: {
    padding: 8,
  },

  refreshText: {
    color: "#2563EB",
    fontSize: 12,
    fontWeight: "700",
  },

  userCard: {
    borderWidth: 1,
    borderColor: "#EDF1F6",
    borderRadius: 13,
    padding: 15,
    marginBottom: 12,
  },

  userTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#2563EB",
  },

  userDetails: {
    flex: 1,
    marginRight: 8,
  },

  userName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#172033",
  },

  userEmail: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },

  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
  },

  activeBadge: {
    backgroundColor: "#ECFDF5",
  },

  inactiveBadge: {
    backgroundColor: "#FEF2F2",
  },

  statusText: {
    fontSize: 10,
    fontWeight: "800",
  },

  activeText: {
    color: "#15803D",
  },

  inactiveText: {
    color: "#DC2626",
  },

  userDivider: {
    height: 1,
    backgroundColor: "#EDF1F6",
    marginVertical: 15,
  },

  userActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },

  actionLabel: {
    color: "#94A3B8",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 7,
  },

  roleBadge: {
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 20,
  },

  adminRoleBadge: {
    backgroundColor: "#F3E8FF",
  },

  userRoleBadge: {
    backgroundColor: "#EFF6FF",
  },

  roleText: {
    fontSize: 11,
    fontWeight: "800",
  },

  adminRoleText: {
    color: "#7E22CE",
  },

  userRoleText: {
    color: "#2563EB",
  },

  actionButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  roleButton: {
    borderWidth: 1,
    borderColor: "#BFDBFE",
    backgroundColor: "#EFF6FF",
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  roleButtonText: {
    color: "#2563EB",
    fontSize: 11,
    fontWeight: "700",
  },

  statusButton: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  deactivateButton: {
    backgroundColor: "#FEF2F2",
  },

  activateButton: {
    backgroundColor: "#ECFDF5",
  },

  statusButtonText: {
    fontSize: 11,
    fontWeight: "700",
  },

  deactivateText: {
    color: "#DC2626",
  },

  activateText: {
    color: "#15803D",
  },

  centerLoader: {
    paddingVertical: 45,
    alignItems: "center",
  },

  loaderText: {
    color: "#64748B",
    fontSize: 13,
    marginTop: 12,
  },

  errorBox: {
    backgroundColor: "#FEF2F2",
    padding: 16,
    borderRadius: 10,
  },

  errorText: {
    color: "#DC2626",
    fontSize: 13,
  },

  retryButton: {
    alignSelf: "flex-start",
    marginTop: 12,
  },

  retryText: {
    color: "#2563EB",
    fontWeight: "800",
    fontSize: 12,
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#334155",
  },

  emptyDescription: {
    fontSize: 12,
    color: "#94A3B8",
    marginTop: 6,
  },

  resultCount: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 12,
    textAlign: "right",
  },

  footer: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 35,
  },
});
