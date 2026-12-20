
import { auth } from "../config/firebase.js";

// Verify Firebase ID token
export const verifyIdToken = async (idToken) => {
  try {
    // Verify token using Firebase Admin
    const decodedToken = await auth.verifyIdToken(idToken);

    // Check whether email exists
    if (!decodedToken.email) {
      throw new Error("Email not found in authentication token");
    }

    // Check whether email is verified
    if (!decodedToken.email_verified) {
      throw new Error("Please verify your email address");
    }

    return {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || "",
      picture: decodedToken.picture || "",
      emailVerified: decodedToken.email_verified,
    };

  } catch (error) {
    throw error;
  }
};
