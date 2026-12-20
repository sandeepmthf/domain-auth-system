import React from "react";

import { Pressable, StyleSheet, Text, View } from "react-native";

import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import { useBreakpoint } from "../../hooks/useBreakpoint";
import { colors, radius } from "../../theme";

/** Hamburger mark drawn with plain views — no icon library required. */
function MenuIcon() {
  return (
    <View style={styles.menuIcon}>
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
      <View style={styles.menuLine} />
    </View>
  );
}

/**
 * Application top bar: page context on the left, session controls on the
 * right. Collapses gracefully on narrow screens.
 */
export default function TopBar({
  title,
  subtitle,
  user,
  onLogout,
  onMenuPress,
  showMenuButton = false,
}) {
  const { isMobile } = useBreakpoint();

  const roleTone = user?.role === "Admin" ? "primary" : "neutral";

  return (
    <View style={styles.bar}>
      <View style={styles.left}>
        {showMenuButton ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            onPress={onMenuPress}
            hitSlop={8}
            style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
          >
            <MenuIcon />
          </Pressable>
        ) : null}

        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>

          {subtitle && !isMobile ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.right}>
        {!isMobile ? (
          <View style={styles.identity}>
            <Avatar uri={user?.picture} name={user?.name} size={34} />

            <View style={styles.identityText}>
              <Text style={styles.name} numberOfLines={1}>
                {user?.name || "Account"}
              </Text>

              <Text style={styles.email} numberOfLines={1}>
                {user?.email}
              </Text>
            </View>

            {user?.role ? (
              <Badge label={user.role} tone={roleTone} />
            ) : null}
          </View>
        ) : (
          <Avatar uri={user?.picture} name={user?.name} size={34} />
        )}

        <Button
          title="Log out"
          onPress={onLogout}
          variant="secondary"
          size="sm"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  menuIcon: {
    gap: 4,
  },
  menuLine: {
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.textSecondary,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
  titleBlock: {
    flexShrink: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  subtitle: {
    marginTop: 1,
    fontSize: 12,
    color: colors.textMuted,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingRight: 12,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  identityText: {
    minWidth: 0,
    maxWidth: 200,
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  email: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
