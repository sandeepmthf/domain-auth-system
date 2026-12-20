
import axios from "axios";
import { getIdToken } from "firebase/auth";
import { auth } from "../config/firebase";

const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

// Get authorization headers using the current Firebase session
const getAuthHeaders = async () => {
  const firebaseUser = auth.currentUser;

  if (!firebaseUser) {
    throw new Error("Authentication required. Please login again.");
  }

  const idToken = await getIdToken(firebaseUser);

  return {
    Authorization: `Bearer ${idToken}`,
    "Content-Type": "application/json",
  };
};

// Fetch all registered users
export const fetchAllUsers = async () => {
  try {
    const headers = await getAuthHeaders();

    const response = await axios.get(
      `${API_URL}/admin/users`,
      { headers }
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      "Unable to retrieve users."
    );
  }
};

// Update a user's role
export const updateUserRole = async (userId, role) => {
  try {
    const headers = await getAuthHeaders();

    const response = await axios.patch(
      `${API_URL}/admin/users/${userId}/role`,
      { role },
      { headers }
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      "Unable to update user role."
    );
  }
};

// Activate or deactivate a user's account
export const updateUserStatus = async (userId, isActive) => {
  try {
    const headers = await getAuthHeaders();

    const response = await axios.patch(
      `${API_URL}/admin/users/${userId}/status`,
      { isActive },
      { headers }
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      "Unable to update account status."
    );
  }
};
