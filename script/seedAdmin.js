// Ye script pehla admin account database mein banata hai.
// Run karne ke liye: npm run seed:admin
import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Admin from "../models/Admin.js";

(async () => {
  await connectDB();

  const email = (process.env.ADMIN_EMAIL || "admin@pexsen.com").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeThisPassword123!";

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`Admin already exists with email: ${email}`);
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await Admin.create({
    name: "PEXSEN Admin",
    email,
    password: hashedPassword,
  });

  console.log("Admin account created successfully!");
  console.log(`Email: ${email}`);
  console.log(`Password: ${password}`);
  console.log("Login ke baad password change kar lein (agar change feature add karayen).");

  mongoose.connection.close();
  process.exit(0);
})();
