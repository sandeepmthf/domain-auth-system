
import { verifyIdToken } from "../services/authService.js";
import User from "../models/User.js";

// 1. Verify Firebase identity and official email domain
export const authenticateUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check authorization header
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const idToken = authHeader.slice(7).trim();

    if (!idToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    // Verify Firebase ID token
    const user = await verifyIdToken(idToken);

    // Require a verified email address
    // authService.js returns emailVerified (camelCase)
    if (!user.email || user.emailVerified !== true) {
      return res.status(403).json({
        success: false,
        message: "Please use a verified email address.",
      });
    }

    // Get allowed organization domain
    const allowedDomain = (
      process.env.ALLOWED_DOMAIN || "hbplus.fit"
    ).toLowerCase();

    // Extract and validate email domain
    const emailDomain = user.email.split("@").pop().toLowerCase();

    if (emailDomain !== allowedDomain) {
      return res.status(403).json({
        success: false,
        message:
          "Access restricted. Please login using your official domain email.",
      });
    }

    // Attach verified user to request
    req.user = user;

    next();
  } catch (error) {
    console.error("Authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token.",
    });
  }
};

// 2. Verify MongoDB account exists and is active
export const requireDbUser = async (req, res, next) => {
  try {
    const dbUser = await User.findOne({
      firebaseUid: req.user.uid,
    });

    if (!dbUser) {
      return res.status(403).json({
        success: false,
        message: "User account not found. Please login again.",
      });
    }

    if (!dbUser.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    // Attach database user to request
    req.dbUser = dbUser;

    next();
  } catch (error) {
    console.error("Database verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to verify your account.",
    });
  }
};

// 3. Authorize access according to MongoDB role
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.dbUser) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!allowedRoles.includes(req.dbUser.role)) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not have permission.",
      });
    }

    next();
  };
};
