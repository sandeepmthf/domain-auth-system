import React from "react";

import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius } from "../../theme";

/**
 * Navigation item list shared by the desktop sidebar and the mobile drawer,
 * so both always render identically.
 */
export default function NavList({ items, activeId, onSelect }) {
  return (
    <View style={styles.list}>
      {items.map((item) => {
        const isActive = item.id === activeId;

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(item.id)}
            style={({ pressed }) => [
              styles.item,
              isActive && styles.itemActive,
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.indicator,
                isActive && styles.indicatorActive,
              ]}
            />

            <Text
              numberOfLines={1}
              style={[styles.label, isActive && styles.labelActive]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 2,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    minHeight: 42,
  },
  itemActive: {
    backgroundColor: colors.primarySoft,
  },
  pressed: {
    backgroundColor: colors.surfaceMuted,
  },
  indicator: {
    width: 3,
    height: 16,
    borderRadius: 2,
    backgroundColor: "transparent",
  },
  indicatorActive: {
    backgroundColor: colors.primary,
  },
  label: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: colors.textSecondary,
  },
  labelActive: {
    color: colors.primary,
    fontWeight: "600",
  },
});
