
import axios from "axios";
import { getIdToken, signOut } from "firebase/auth";
import { auth } from "../config/firebase";

// Backend API URL
const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Sends Firebase ID token to backend.
 * Backend verifies identity, email domain,
 * and creates or updates the MongoDB user.
 */
export const authenticateWithBackend = async (firebaseUser) => {
  try {
    if (!firebaseUser) {
      throw new Error("No authenticated Firebase user found.");
    }

    const idToken = await getIdToken(firebaseUser);

    const response = await axios.post(
      `${API_URL}/auth/login`,
      {},
      {
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );

    return response.data;
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Authentication failed. Please try again.";

    throw new Error(message);
  }
};

/**
 * Fetches protected dashboard data.
 * Backend verifies Firebase token and MongoDB account.
 * Returns the actual database user and role.
 */
export const fetchDashboardData = async (firebaseUser) => {
  try {
    if (!firebaseUser) {
      throw new Error("No authenticated Firebase user found.");
    }

    const idToken = await getIdToken(firebaseUser);

    const response = await axios.get(
      `${API_URL}/user/dashboard`,
      {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        timeout: 10000,
      }
    );

    return response.data.user;
  } catch (error) {
    const message =
      error.response?.data?.message ||
      error.message ||
      "Unable to load dashboard.";

    throw new Error(message);
  }
};

/**
 * Signs out the current Firebase user.
 */
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error("Unable to sign out. Please try again.");
  }
};
