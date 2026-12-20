import React, { useState } from "react";

import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

import Brand from "../Brand";
import NavList from "./NavList";
import TopBar from "./TopBar";
import { useBreakpoint } from "../../hooks/useBreakpoint";
import { colors, layout, radius } from "../../theme";

/**
 * Application frame.
 *
 * Desktop and large laptops get a persistent sidebar. Phones and tablets get
 * a top bar with a hamburger that opens a drawer. The navigation content is
 * shared, so both modes stay identical.
 */
export default function AppShell({
  navItems = [],
  activeNav,
  onNavChange,
  title,
  subtitle,
  user,
  onLogout,
  children,
}) {
  const { showSidebar } = useBreakpoint();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavSelect = (id) => {
    setDrawerOpen(false);
    onNavChange(id);
  };

  const navigation = (
    <>
      <View style={styles.sidebarBrand}>
        <Brand size="md" subtitle="Secure workspace" />
      </View>

      <NavList
        items={navItems}
        activeId={activeNav}
        onSelect={handleNavSelect}
      />

      <View style={styles.sidebarFooter}>
        <Text style={styles.footerTitle}>Domain Auth System</Text>
        <Text style={styles.footerText}>Role-based access control</Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />

      <View style={styles.body}>
        {showSidebar ? (
          <View style={styles.sidebar}>{navigation}</View>
        ) : null}

        <View style={styles.main}>
          <TopBar
            title={title}
            subtitle={subtitle}
            user={user}
            onLogout={onLogout}
            showMenuButton={!showSidebar}
            onMenuPress={() => setDrawerOpen(true)}
          />

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>{children}</View>
          </ScrollView>
        </View>
      </View>

      {!showSidebar && drawerOpen ? (
        <View style={styles.drawerRoot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close navigation menu"
            onPress={() => setDrawerOpen(false)}
            style={styles.backdrop}
          />

          <View style={styles.drawer}>
            <View style={styles.drawerHeader}>
              <Brand size="sm" />

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close navigation menu"
                onPress={() => setDrawerOpen(false)}
                hitSlop={10}
                style={({ pressed }) => [
                  styles.drawerClose,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.drawerCloseText}>×</Text>
              </Pressable>
            </View>

            {navigation}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    flexDirection: "row",
  },

  // Sidebar (desktop)
  sidebar: {
    width: layout.sidebarWidth,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 18,
    justifyContent: "space-between",
  },
  sidebarBrand: {
    marginBottom: 26,
  },
  sidebarFooter: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  footerText: {
    marginTop: 2,
    fontSize: 11,
    color: colors.textMuted,
  },

  // Main column
  main: {
    flex: 1,
    minWidth: 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  content: {
    width: "100%",
    maxWidth: layout.contentMaxWidth,
    alignSelf: "center",
    gap: 20,
  },

  // Drawer (mobile / tablet)
  drawerRoot: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: "row",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  drawer: {
    width: 280,
    maxWidth: "85%",
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 20,
    shadowColor: "#0F172A",
    shadowOpacity: 0.16,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
  drawerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },
  drawerClose: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  drawerCloseText: {
    fontSize: 20,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
});
