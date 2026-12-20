
import React, { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";

import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";

import { auth, googleProvider } from "./src/config/firebase";

import {
  authenticateWithBackend,
  fetchDashboardData,
  logoutUser,
} from "./src/services/authService";

import Brand from "./src/components/Brand";
import Banner from "./src/components/ui/Banner";
import Button from "./src/components/ui/Button";
import LoginScreen from "./src/screens/LoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import AdminDashboard from "./src/screens/AdminDashboard";
import { colors, radius, spacing } from "./src/theme";

WebBrowser.maybeCompleteAuthSession();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [authenticating, setAuthenticating] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  // Google OAuth configuration.
  // Web uses the web client. Native builds use the platform client IDs when
  // they are configured; when absent the web client is used, which keeps
  // Expo Go working without extra setup.
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    androidClientId:
      Platform.OS === "android"
        ? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
        : undefined,
    iosClientId:
      Platform.OS === "ios"
        ? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
        : undefined,
    scopes: ["openid", "profile", "email"],
  });

  // Firebase authentication state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError("");

          // Verify identity and domain with backend
          await authenticateWithBackend(firebaseUser);

          // Fetch protected user data and MongoDB role
          const dashboardUser = await fetchDashboardData(
            firebaseUser
          );

          // Store backend-authorized user data
          setUser(dashboardUser);
        } catch (err) {
          setUser(null);

          setError(
            err.message ||
              "Authentication failed. Please try again."
          );

          // Sign out users rejected by backend
          await signOut(auth).catch(() => {});
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
  }, []);

  // Handle Google Sign-In response on Android/iOS
  useEffect(() => {
    const handleNativeGoogleResponse = async () => {
      if (
        Platform.OS === "web" ||
        response?.type !== "success"
      ) {
        return;
      }

      try {
        setError("");

        const idToken =
          response.authentication?.idToken ||
          response.params?.id_token;

        if (!idToken) {
          throw new Error(
            "Google ID token was not received."
          );
        }

        const credential =
          GoogleAuthProvider.credential(idToken);

        await signInWithCredential(auth, credential);

        // Firebase listener handles backend authentication
      } catch (err) {
        setError(
          err.message || "Google authentication failed."
        );
      }
    };

    handleNativeGoogleResponse();
  }, [response]);

  // Google Sign-In for web
  const handleWebSignIn = async () => {
    try {
      setError("");
      setAuthenticating(true);

      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Google authentication failed."
      );
    } finally {
      setAuthenticating(false);
    }
  };

  // Start Google Sign-In
  const handleLogin = async () => {
    if (Platform.OS === "web") {
      await handleWebSignIn();
      return;
    }

    if (!request) {
      setError("Google Sign-In is not ready yet.");
      return;
    }

    setError("");
    setAuthenticating(true);

    try {
      await promptAsync();
    } catch (err) {
      setError(
        err.message || "Unable to start Google Sign-In."
      );
    } finally {
      setAuthenticating(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      setLoading(true);
      setError("");

      await logoutUser();

      setUser(null);
    } catch (err) {
      setError(err.message || "Unable to logout.");
    } finally {
      setLoading(false);
    }
  };

  // Session restoration / verification
  if (loading) {
    return (
      <View style={styles.centerScreen}>
        <Brand size="lg" />

        <ActivityIndicator size="large" color={colors.primary} />

        <Text style={styles.loadingText}>
          Securing your session...
        </Text>
      </View>
    );
  }

  // Role-based dashboard selection
  if (user) {
    if (user.role === "Admin") {
      return (
        <AdminDashboard
          user={user}
          onLogout={handleLogout}
        />
      );
    }

    if (user.role === "User") {
      return (
        <DashboardScreen
          user={user}
          onLogout={handleLogout}
        />
      );
    }

    // Fail closed if backend returns an unexpected role
    return (
      <View style={styles.centerScreen}>
        <View style={styles.deniedCard}>
          <Banner
            tone="error"
            title="Access denied"
            message="Your account does not have a recognized role. Please contact your administrator."
          />

          <Button
            title="Log out"
            onPress={handleLogout}
            variant="secondary"
            fullWidth
          />
        </View>
      </View>
    );
  }

  // Login screen
  return (
    <LoginScreen
      onLogin={handleLogin}
      loading={authenticating}
      error={error}
      disabled={Platform.OS !== "web" && !request}
      disabledReason="Google Sign-In is still starting. Please try again in a moment."
    />
  );
}

const styles = StyleSheet.create({
  centerScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  deniedCard: {
    width: "100%",
    maxWidth: 420,
    gap: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
  },
});
