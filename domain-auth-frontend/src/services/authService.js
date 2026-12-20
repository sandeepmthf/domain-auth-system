
import {
  signInWithPopup,
  signOut,
} from "firebase/auth";

import axios from "axios";

import { auth, googleProvider } from "../config/firebase";

// Backend API URL
const API_URL = "http://localhost:5000/api";

// Google Login
export const loginWithGoogle = async () => {
  try {
    // 1. Open Google sign-in popup
    const result = await signInWithPopup(auth, googleProvider);

    // 2. Get Firebase ID token
    const idToken = await result.user.getIdToken();

    // 3. Send token to backend for verification
    const response = await axios.post(
      `${API_URL}/auth/login`,
      {},
      {
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      }
    );

    // 4. Return authenticated user data
    return response.data;

  } catch (error) {
    // Sign out if backend rejects authentication
    try {
      await signOut(auth);
    } catch (signOutError) {
      console.error("Firebase sign-out error:", signOutError);
    }

    console.error("Google login failed:", error);

    // Pass error to App.jsx
    throw error;
  }
};

// Logout
export const logoutUser = async () => {
  try {
    await signOut(auth);
    console.log("User logged out successfully");
  } catch (error) {
    console.error("Logout failed:", error);
    throw error;
  }
};
