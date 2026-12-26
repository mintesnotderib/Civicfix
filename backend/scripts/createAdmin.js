
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline/promises";
import { stdin, stdout } from "node:process";

import connectDB from "../config/db.js";
import User from "../models/User.js";

import {
  validateFullName,
  validateEmail,
  validatePhone,
  validatePassword,
} from "../utils/validators.js";

const askHidden = (prompt) => {
  return new Promise((resolve, reject) => {
    if (!stdin.isTTY) {
      reject(new Error("Run this script directly in a terminal."));
      return;
    }

    stdout.write(prompt);

    let value = "";

    const onData = (character) => {
      if (character === "\u0003") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        reject(new Error("Admin setup cancelled."));
        return;
      }

      if (character === "\r" || character === "\n") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        resolve(value);
        return;
      }

      if (character === "\u007f" || character === "\b") {
        value = value.slice(0, -1);
        return;
      }

      if (character >= " ") {
        value += character;
      }
    };

    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    stdin.on("data", onData);
  });
};

const main = async () => {
  const terminal = readline.createInterface({
    input: stdin,
    output: stdout,
  });

  try {
    console.log("\nCivicFix – Create Administrator\n");

    const fullName = await terminal.question("Admin full name: ");
    const email = await terminal.question("Admin email: ");
    const phone = await terminal.question("Admin phone: ");

    terminal.close();

    const password = await askHidden("Admin password (hidden): ");
    const confirmPassword = await askHidden("Confirm password (hidden): ");

    const errors = [
      validateFullName(fullName),
      validateEmail(email),
      validatePhone(phone),
      validatePassword(password),
    ].filter(Boolean);

    if (errors.length > 0) {
      throw new Error(errors[0]);
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      throw new Error("An account with this email already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: hashedPassword,
      role: "admin",
      accountStatus: "active",
    });

    console.log("\nAdministrator created successfully.");
    console.log(`Name: ${admin.fullName}`);
    console.log(`Email: ${admin.email}`);
    console.log(`Role: ${admin.role}`);
    console.log("\nYou can now log in using the Admin account type.");
  } finally {
    if (terminal && !terminal.closed) {
      terminal.close();
    }

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

main().catch((error) => {
  console.error("\nAdmin setup failed:", error.message);
  process.exitCode = 1;
});
