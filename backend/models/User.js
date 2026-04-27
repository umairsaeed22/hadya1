import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true }, // In production, hash this!
  role: { type: String, enum: ["MANAGEMENT", "OPERATIONS", "LEGAL", "FINANCE"], required: true }
});

export default mongoose.model("User", userSchema);
