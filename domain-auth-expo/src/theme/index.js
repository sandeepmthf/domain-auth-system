import { Platform } from "react-native";

// Design tokens for the Domain Auth System interface.
// A single source of truth for colour, spacing, radius, type and elevation
// so every screen stays visually consistent.

export const colors = {
  // Surfaces
  background: "#F8FAFC",
  surface: "#FFFFFF",
  surfaceMuted: "#F1F5F9",
  surfaceHover: "#F8FAFC",

  // Borders
  border: "#E2E8F0",
  borderStrong: "#CBD5E1",

  // Text
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#94A3B8",
  textInverse: "#FFFFFF",

  // Brand accent (indigo)
  primary: "#4F46E5",
  primaryHover: "#4338CA",
  primarySoft: "#EEF2FF",
  primaryBorder: "#C7D2FE",

  // Semantic states
  success: "#15803D",
  successSoft: "#F0FDF4",
  successBorder: "#BBF7D0",

  danger: "#B91C1C",
  dangerSoft: "#FEF2F2",
  dangerBorder: "#FECACA",

  warning: "#B45309",
  warningSoft: "#FFFBEB",
  warningBorder: "#FDE68A",

  neutral: "#475569",
  neutralSoft: "#F1F5F9",
  neutralBorder: "#E2E8F0",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  full: 999,
};

export const layout = {
  // At or above this width the persistent sidebar is shown.
  sidebarBreakpoint: 1024,
  sidebarWidth: 248,
  topBarHeight: 64,
  contentMaxWidth: 1180,
  formMaxWidth: 420,
};

export const typography = {
  h1: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 34,
  },
  h2: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.text,
    lineHeight: 28,
  },
  h3: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    fontWeight: "400",
    color: colors.textSecondary,
    lineHeight: 21,
  },
  bodyStrong: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
    lineHeight: 21,
  },
  caption: {
    fontSize: 13,
    fontWeight: "400",
    color: colors.textMuted,
    lineHeight: 18,
  },
  overline: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.textMuted,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
};

// Elevation that renders on both native (shadow* / elevation) and web
// (shadow* maps to box-shadow in react-native-web).
export const shadows = {
  none: {},
  card: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  raised: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.08,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  overlay: {
    shadowColor: "#0F172A",
    shadowOpacity: 0.16,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
};

// Minimum comfortable touch target for pointer-coarse devices.
export const touchTarget = Platform.OS === "web" ? 36 : 44;

export const theme = {
  colors,
  spacing,
  radius,
  layout,
  typography,
  shadows,
  touchTarget,
};

export default theme;
