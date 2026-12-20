
import express from "express";

import { authenticateUser } from "../middleware/authMiddleware.js";

import { loginUser } from "../controllers/authController.js";

const router = express.Router();

// Google authentication login route
router.post("/login", authenticateUser, loginUser);

export default router;
