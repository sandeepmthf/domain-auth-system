
import express from "express";

import {
  authenticateUser,
  requireDbUser,
} from "../middleware/authMiddleware.js";

import { getDashboard } from "../controllers/userController.js";

const router = express.Router();

// Protected dashboard route
router.get(
  "/dashboard",
  authenticateUser,
  requireDbUser,
  getDashboard
);

export default router;
