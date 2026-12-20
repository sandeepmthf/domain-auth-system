
import { auth } from "../config/firebase.js";

// Reject ID tokens belonging to users disabled in Firebase. This adds one
// revocation lookup per request, but makes account disablement effective
// immediately instead of waiting for token expiry (up to one hour).
// Set FIREBASE_CHECK_REVOKED=false to disable the lookup if it ever causes
// availability problems.
const CHECK_REVOKED = process.env.FIREBASE_CHECK_REVOKED !== "false";

// Verify Firebase ID token
export const verifyIdToken = async (idToken) => {
  // Signature, expiry, and project audience are verified by the Admin SDK.
  const decodedToken = await auth.verifyIdToken(idToken, CHECK_REVOKED);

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
};
