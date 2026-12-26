
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";

import {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePassword,
} from "../utils/validators.js";

// Remove sensitive information before returning a user
const formatUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  accountStatus: user.accountStatus,
  profileImage: user.profileImage,
  workerApplication: user.workerApplication,
  createdAt: user.createdAt,
});

// @desc Register a new resident
// @route POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const { fullName, email, phone, password, confirmPassword } = req.body;

    // Validate registration information
    const errors = [
      validateFullName(fullName),
      validateEmail(email),
      validatePhone(phone),
      validatePassword(password),
    ].filter(Boolean);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors[0],
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check for existing account
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Public registration always creates a resident
    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: "resident",
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Resident account created successfully",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    // Handle duplicate email race conditions
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    next(error);
  }
};

// @desc Login user
// @route POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;

    if (
      !email ||
      typeof email !== "string" ||
      !password ||
      typeof password !== "string" ||
      !role
    ) {
      return res.status(400).json({
        success: false,
        message: "Email, password and account type are required",
      });
    }

    const allowedRoles = ["resident", "fieldWorker", "admin"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account type",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Password is explicitly selected because the schema hides it
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is suspended. Please contact the administrator.",
      });
    }

    // Verify selected login role
    if (user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is not registered as ${role}`,
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get currently authenticated user
// @route GET /api/auth/me
export const getCurrentUser = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: formatUser(req.user),
    });
  } catch (error) {
    next(error);
  }
};
