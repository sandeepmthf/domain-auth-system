
import express from "express";

import {
  authenticateUser,
  requireDbUser,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../controllers/adminController.js";

const router = express.Router();

// All routes below require an authenticated Admin
router.use(authenticateUser, requireDbUser, authorizeRoles("Admin"));

// Get all registered users
router.get("/users", getAllUsers);

// Update a user's role
router.patch("/users/:userId/role", updateUserRole);

// Activate or deactivate a user
router.patch("/users/:userId/status", updateUserStatus);

export default router;
