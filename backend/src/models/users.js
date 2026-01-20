import mongoose from "mongoose";

// Define roles
export const roles = {
  USER: "User",
  ADMIN: "Admin",
  SUPERADMIN: "SuperAdmin",
};

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: [roles.USER, roles.ADMIN, roles.SUPERADMIN],
      default: roles.USER,
    },
    // per-user tab visibility permissions (map of tabId -> boolean)
    tabs: {
      type: Map,
      of: Boolean,
      default: {},
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;