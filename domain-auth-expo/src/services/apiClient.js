
import axios from "axios";
import { signOut } from "firebase/auth";

import { auth } from "../config/firebase";

// Backend API URL
const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:5000/api";

// The only 403 that does NOT invalidate the session: the user is
// authenticated, just not permitted to perform that specific action.
// Every other 403 (unverified email, wrong domain, missing account,
// deactivated account) means the session is no longer valid.
const PERMISSION_DENIED_MESSAGE =
  "Access denied. You do not have permission.";

const apiClient = axios.create({
  timeout: 10000,
});

// When the backend proves the session is no longer valid, sign the user out.
// onAuthStateChanged then clears application state, so no protected screen
// can remain visible after the session ends.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    const sessionInvalid =
      status === 401 ||
      (status === 403 && message !== PERMISSION_DENIED_MESSAGE);

    if (sessionInvalid) {
      await signOut(auth).catch(() => {});
    }

    return Promise.reject(error);
  }
);

export { API_URL };
export default apiClient;
