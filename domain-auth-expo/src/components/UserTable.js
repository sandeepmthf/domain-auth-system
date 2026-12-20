import React from "react";

import { StyleSheet, Text, View } from "react-native";

import Avatar from "./ui/Avatar";
import Badge from "./ui/Badge";
import Button from "./ui/Button";
import { useBreakpoint } from "../hooks/useBreakpoint";
import { colors, radius } from "../theme";

const COLUMN = {
  user: { flex: 1, minWidth: 0 },
  role: { width: 108 },
  status: { width: 108 },
  actions: { width: 224 },
};

function isSelf(item, currentUserEmail) {
  if (!currentUserEmail) return false;

  return (
    item.email?.toLowerCase() === currentUserEmail.toLowerCase()
  );
}

function roleTone(role) {
  return role === "Admin" ? "primary" : "neutral";
}

/**
 * Registered-accounts table.
 *
 * Renders a real columnar table on wide screens and stacked cards on narrow
 * screens so nothing ever scrolls horizontally. Administrative controls are
 * hidden on the administrator's own row, mirroring the backend rules.
 */
export default function UserTable({
  users,
  currentUserEmail,
  updatingUserId,
  onRoleChange,
  onStatusChange,
}) {
  const { isMobile } = useBreakpoint();

  if (isMobile) {
    return (
      <View style={styles.mobileList}>
        {users.map((item) => {
          const self = isSelf(item, currentUserEmail);
          const busy = updatingUserId === item._id;

          return (
            <View key={item._id} style={styles.mobileCard}>
              <View style={styles.mobileTop}>
                <Avatar uri={item.picture} name={item.name} size={40} />

                <View style={styles.mobileIdentity}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.name || "Unknown user"}
                  </Text>

                  <Text style={styles.email} numberOfLines={1}>
                    {item.email}
                  </Text>
                </View>
              </View>

              <View style={styles.mobileBadges}>
                <Badge label={item.role} tone={roleTone(item.role)} />

                <Badge
                  label={item.isActive ? "Active" : "Inactive"}
                  tone={item.isActive ? "success" : "danger"}
                  dot
                />

                {self ? (
                  <Badge label="Your account" tone="neutral" />
                ) : null}
              </View>

              {!self ? (
                <View style={styles.mobileActions}>
                  <Button
                    title={item.role === "Admin" ? "Make User" : "Make Admin"}
                    variant="secondary"
                    size="sm"
                    loading={busy}
                    onPress={() =>
                      onRoleChange(item, item.role === "Admin" ? "User" : "Admin")
                    }
                    style={styles.mobileAction}
                  />

                  <Button
                    title={item.isActive ? "Deactivate" : "Activate"}
                    variant={item.isActive ? "danger" : "secondary"}
                    size="sm"
                    disabled={busy}
                    onPress={() => onStatusChange(item)}
                    style={styles.mobileAction}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <View>
      <View style={[styles.headerRow, styles.rowBase]}>
        <Text style={[styles.headerCell, COLUMN.user]}>User</Text>
        <Text style={[styles.headerCell, COLUMN.role]}>Role</Text>
        <Text style={[styles.headerCell, COLUMN.status]}>Status</Text>
        <Text style={[styles.headerCell, COLUMN.actions]}>Actions</Text>
      </View>

      {users.map((item) => {
        const self = isSelf(item, currentUserEmail);
        const busy = updatingUserId === item._id;

        return (
          <View key={item._id} style={[styles.row, styles.rowBase]}>
            <View style={[styles.cell, COLUMN.user]}>
              <Avatar uri={item.picture} name={item.name} size={36} />

              <View style={styles.identity}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name || "Unknown user"}
                </Text>

                <Text style={styles.email} numberOfLines={1}>
                  {item.email}
                </Text>
              </View>
            </View>

            <View style={[styles.cell, COLUMN.role]}>
              <Badge label={item.role} tone={roleTone(item.role)} />
            </View>

            <View style={[styles.cell, COLUMN.status]}>
              <Badge
                label={item.isActive ? "Active" : "Inactive"}
                tone={item.isActive ? "success" : "danger"}
                dot
              />
            </View>

            <View style={[styles.cell, styles.cellActions, COLUMN.actions]}>
              {self ? (
                <Text style={styles.selfNote}>Your account</Text>
              ) : (
                <>
                  <Button
                    title={item.role === "Admin" ? "Make User" : "Make Admin"}
                    variant="secondary"
                    size="sm"
                    disabled={busy}
                    onPress={() =>
                      onRoleChange(item, item.role === "Admin" ? "User" : "Admin")
                    }
                  />

                  <Button
                    title={item.isActive ? "Deactivate" : "Activate"}
                    variant={item.isActive ? "danger" : "secondary"}
                    size="sm"
                    disabled={busy}
                    onPress={() => onStatusChange(item)}
                  />
                </>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rowBase: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  headerRow: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surfaceMuted,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },

  row: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cell: {
    justifyContent: "center",
  },
  cellActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },

  identity: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  email: {
    marginTop: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  selfNote: {
    fontSize: 12,
    color: colors.textMuted,
    fontStyle: "italic",
  },

  // Mobile cards
  mobileList: {
    gap: 12,
    padding: 14,
  },
  mobileCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 12,
  },
  mobileTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  mobileIdentity: {
    flex: 1,
    minWidth: 0,
  },
  mobileBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  mobileActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  mobileAction: {
    flexGrow: 1,
    minWidth: 120,
  },
});
