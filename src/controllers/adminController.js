
import mongoose from "mongoose";
import User from "../models/User.js";

// Only return fields required by the admin dashboard
const SAFE_USER_FIELDS =
  "_id name email picture role isActive createdAt updatedAt";

// True when the change would leave the system with no active Admin, i.e. it
// targets the last remaining administrator. Demoting to "User" and setting
// isActive to false are the only two transitions that can remove admin rights.
const wouldRemoveLastAdmin = async (userId, { role, isActive }) => {
  const target = await User.findById(userId).select("role isActive").lean();

  if (!target || target.role !== "Admin" || !target.isActive) {
    return false;
  }

  const removesAdminRights = role === "User" || isActive === false;

  if (!removesAdminRights) {
    return false;
  }

  const remainingActiveAdmins = await User.countDocuments({
    role: "Admin",
    isActive: true,
    _id: { $ne: target._id },
  });

  return remainingActiveAdmins === 0;
};

// Get all registered users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select(SAFE_USER_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
};

// Update a user's role
export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!["Admin", "User"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be Admin or User.",
      });
    }

    if (req.dbUser._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    // Never allow the last active Admin to be demoted
    if (
      role === "User" &&
      (await wouldRemoveLastAdmin(userId, { role }))
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot demote the last Admin.",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { role } },
      {
        new: true,
        runValidators: true,
      }
    ).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update role error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update user role.",
    });
  }
};

// Activate or deactivate a user's account
export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    if (req.dbUser._id.toString() === userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own account status.",
      });
    }

    // Never allow the last active Admin to be deactivated
    if (
      isActive === false &&
      (await wouldRemoveLastAdmin(userId, { isActive }))
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot deactivate the last Admin.",
      });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { isActive } },
      {
        new: true,
        runValidators: true,
      }
    ).select(SAFE_USER_FIELDS);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User account status updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update account status.",
    });
  }
};
