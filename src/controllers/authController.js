
import User from "../models/User.js";

export const loginUser = async (req, res) => {
  try {
    // User details verified by Firebase authentication middleware
    const firebaseUser = req.user;

    // Create or update the user in MongoDB
    const user = await User.findOneAndUpdate(
      { firebaseUid: firebaseUser.uid },
      {
        $set: {
          name: firebaseUser.name || firebaseUser.email,
          email: firebaseUser.email,
          picture: firebaseUser.picture || "",
        },
        $setOnInsert: {
          role: "User",
          isActive: true,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    // Reject disabled accounts
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Contact the administrator.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      user: {
        uid: user.firebaseUid,
        name: user.name,
        email: user.email,
        picture: user.picture,
        emailVerified: firebaseUser.emailVerified,
        role: user.role,
      },
    });
  } catch (error) {
    // Unique index conflict: the email already belongs to another Firebase
    // account, or a concurrent first login created the record.
    if (error?.code === 11000) {
      console.error("Login duplicate key error:", error.message);

      return res.status(409).json({
        success: false,
        message:
          "This account could not be linked. Please contact your administrator.",
      });
    }

    console.error("Login controller error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};
