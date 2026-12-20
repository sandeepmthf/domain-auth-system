
import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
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

import DashboardScreen from "./src/screens/DashboardScreen";
import AdminDashboard from "./src/screens/AdminDashboard";

WebBrowser.maybeCompleteAuthSession();

export default function App() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  // Google OAuth configuration for Android and iOS
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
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

      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Google authentication failed."
      );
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

    try {
      await promptAsync();
    } catch (err) {
      setError(
        err.message || "Unable to start Google Sign-In."
      );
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

  // Loading screen
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2563EB" />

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
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.accessDeniedTitle}>
            Access Denied
          </Text>

          <Text style={styles.accessDeniedText}>
            Your account does not have a recognized role.
            Please contact your administrator.
          </Text>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogout}
          >
            <Text style={styles.buttonText}>
              Logout
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Login screen
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>D</Text>
        </View>

        <Text style={styles.title}>
          Domain Auth System
        </Text>

        <Text style={styles.subtitle}>
          Secure access using your official email account.
        </Text>

        <TouchableOpacity
          style={[
            styles.loginButton,
            Platform.OS !== "web" &&
              !request &&
              styles.disabledButton,
          ]}
          onPress={handleLogin}
          disabled={
            Platform.OS !== "web" && !request
          }
          activeOpacity={0.85}
        >
          <Text style={styles.buttonText}>
            Continue with Google
          </Text>
        </TouchableOpacity>

        <Text style={styles.domainText}>
          Only @hbplus.fit accounts are allowed.
        </Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.error}>
              {error}
            </Text>
          </View>
        ) : null}
      </View>

      <Text style={styles.footer}>
        Domain Auth System · Secure Workspace
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    padding: 20,
  },

  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: "#FFFFFF",
    padding: 35,
    borderRadius: 18,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EDF5",
    elevation: 4,
    shadowColor: "#000000",
    shadowOpacity: 0.06,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: 5,
    },
  },

  logo: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#172033",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 12,
    marginBottom: 30,
    textAlign: "center",
    lineHeight: 21,
  },

  loginButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 15,
    paddingHorizontal: 25,
    borderRadius: 9,
    width: "100%",
    alignItems: "center",
  },

  disabledButton: {
    opacity: 0.5,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },

  domainText: {
    color: "#64748B",
    fontSize: 12,
    marginTop: 20,
    textAlign: "center",
  },

  errorContainer: {
    width: "100%",
    backgroundColor: "#FEF2F2",
    borderRadius: 9,
    padding: 12,
    marginTop: 20,
  },

  error: {
    color: "#DC2626",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },

  loadingText: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 15,
  },

  accessDeniedTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: "#DC2626",
    marginBottom: 12,
  },

  accessDeniedText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 25,
  },

  footer: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 25,
  },
});
