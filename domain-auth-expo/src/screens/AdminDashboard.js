import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import AppShell from "../components/layout/AppShell";
import UserTable from "../components/UserTable";
import Banner from "../components/ui/Banner";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import LoadingState from "../components/ui/LoadingState";
import StatCard from "../components/ui/StatCard";
import {
  fetchAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../services/adminService";
import { colors, radius, spacing } from "../theme";

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "users", label: "User management" },
];

const FILTERS = ["All", "Active", "Inactive", "Admins", "Users"];

/**
 * Admin dashboard.
 *
 * All authorisation decisions are made by the backend. This screen only
 * renders what the API returns and hides controls the server would reject
 * (the administrator's own row). The last-active-Admin protection stays
 * enforced server-side; any rejection surfaces here as an error banner.
 */
export default function AdminDashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState("overview");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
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

  // Statistics derived from real API data only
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

  /**
   * Confirmation gate for every sensitive administrative action.
   * Native uses Alert; web uses a blocking confirm.
   */
  const confirmAction = (title, message, onConfirm, destructive = false) => {
    if (Platform.OS === "web") {
      const confirmed = window.confirm(`${title}\n\n${message}`);

      if (confirmed) onConfirm();
      return;
    }

    Alert.alert(title, message, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Confirm",
        style: destructive ? "destructive" : "default",
        onPress: onConfirm,
      },
    ]);
  };

  // Change a user's role
  const handleRoleChange = (targetUser, newRole) => {
    if (targetUser.role === newRole) return;

    confirmAction(
      "Change user role",
      `Change ${targetUser.name}'s role to ${newRole}?`,
      async () => {
        try {
          setUpdatingUserId(targetUser._id);
          setNotice(null);

          const response = await updateUserRole(
            targetUser._id,
            newRole
          );

          setUsers((previousUsers) =>
            previousUsers.map((item) =>
              item._id === targetUser._id ? response.user : item
            )
          );

          setNotice({
            tone: "success",
            title: "Role updated",
            message: `${targetUser.name}'s role is now ${newRole}.`,
          });
        } catch (err) {
          setNotice({
            tone: "error",
            title: "Update failed",
            message: err.message,
          });
        } finally {
          setUpdatingUserId(null);
        }
      }
    );
  };

  // Activate or deactivate an account
  const handleStatusChange = (targetUser) => {
    const newStatus = !targetUser.isActive;
    const action = newStatus ? "activate" : "deactivate";

    confirmAction(
      `${newStatus ? "Activate" : "Deactivate"} account`,
      `Are you sure you want to ${action} ${targetUser.name}'s account?`,
      async () => {
        try {
          setUpdatingUserId(targetUser._id);
          setNotice(null);

          const response = await updateUserStatus(
            targetUser._id,
            newStatus
          );

          setUsers((previousUsers) =>
            previousUsers.map((item) =>
              item._id === targetUser._id ? response.user : item
            )
          );

          setNotice({
            tone: "success",
            title: "Account updated",
            message: `${targetUser.name}'s account has been ${
              newStatus ? "activated" : "deactivated"
            }.`,
          });
        } catch (err) {
          setNotice({
            tone: "error",
            title: "Update failed",
            message: err.message,
          });
        } finally {
          setUpdatingUserId(null);
        }
      },
      !newStatus
    );
  };

  const renderOverview = () => (
    <>
      <View>
        <Text style={styles.pageTitle}>Organization overview</Text>

        <Text style={styles.pageSubtitle}>
          Live statistics from registered accounts.
        </Text>
      </View>

      {loading ? (
        <Card>
          <LoadingState label="Loading organization data..." />
        </Card>
      ) : (
        <>
          <View style={styles.statsGrid}>
            <StatCard
              label="Total users"
              value={stats.total}
              description="Registered accounts"
              tone="primary"
            />

            <StatCard
              label="Active users"
              value={stats.active}
              description="Enabled accounts"
              tone="success"
            />

            <StatCard
              label="Administrators"
              value={stats.admins}
              description="Accounts with admin access"
              tone="warning"
            />

            <StatCard
              label="Inactive users"
              value={stats.inactive}
              description="Disabled accounts"
              tone="danger"
            />
          </View>

          <Card
            title="User management"
            description="Search accounts, change roles and control access."
            headerRight={
              <Button
                title="Manage users"
                size="sm"
                onPress={() => setActiveNav("users")}
              />
            }
          >
            <Text style={styles.cardBody}>
              {stats.total} registered {stats.total === 1 ? "account" : "accounts"} ·{" "}
              {stats.admins} {stats.admins === 1 ? "administrator" : "administrators"} ·{" "}
              {stats.inactive} inactive
            </Text>
          </Card>
        </>
      )}
    </>
  );

  const renderUsers = () => (
    <>
      <View>
        <Text style={styles.pageTitle}>User management</Text>

        <Text style={styles.pageSubtitle}>
          Search accounts, change roles and control access.
        </Text>
      </View>

      {notice ? (
        <Banner
          tone={notice.tone}
          title={notice.title}
          message={notice.message}
        />
      ) : null}

      <Card padded={false}>
        <View style={styles.toolbar}>
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name or email..."
            accessibilityLabel="Search users by name or email"
            style={styles.searchField}
          />

          <Button
            title={refreshing ? "Refreshing..." : "Refresh"}
            variant="secondary"
            size="sm"
            disabled={refreshing}
            onPress={() => loadUsers(true)}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setFilter(item)}
                style={({ pressed }) => [
                  styles.filterPill,
                  selected && styles.filterPillActive,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.filterTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {error ? (
          <View style={styles.sectionBody}>
            <Banner
              tone="error"
              title="Unable to load users"
              message={error}
              actionLabel="Try again"
              onAction={() => loadUsers()}
            />
          </View>
        ) : loading ? (
          <LoadingState label="Loading users..." />
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            title="No users found"
            description="Try a different search term or filter."
            actionLabel={
              search || filter !== "All" ? "Clear filters" : undefined
            }
            onAction={
              search || filter !== "All"
                ? () => {
                    setSearch("");
                    setFilter("All");
                  }
                : undefined
            }
          />
        ) : (
          <>
            <UserTable
              users={filteredUsers}
              currentUserEmail={user?.email}
              updatingUserId={updatingUserId}
              onRoleChange={handleRoleChange}
              onStatusChange={handleStatusChange}
            />

            <View style={styles.resultBar}>
              <Text style={styles.resultText}>
                Showing {filteredUsers.length} of {users.length} accounts
              </Text>
            </View>
          </>
        )}
      </Card>
    </>
  );

  return (
    <AppShell
      navItems={NAV_ITEMS}
      activeNav={activeNav}
      onNavChange={setActiveNav}
      title={activeNav === "users" ? "User management" : "Overview"}
      subtitle="Administration"
      user={user}
      onLogout={onLogout}
    >
      {activeNav === "users" ? renderUsers() : renderOverview()}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  pageTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 28,
  },
  pageSubtitle: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textSecondary,
  },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.lg,
  },

  cardBody: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 21,
  },

  toolbar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.md,
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchField: {
    flex: 1,
    minWidth: 0,
  },

  filterRow: {
    gap: 8,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterPillActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primaryBorder,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  filterTextActive: {
    color: colors.primary,
  },
  pressed: {
    opacity: 0.8,
  },

  sectionBody: {
    padding: spacing.xl,
  },

  resultBar: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  resultText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
