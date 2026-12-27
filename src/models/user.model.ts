import mongoose, { Document, Schema } from "mongoose";

// Define the Blog interface extending Mongoose Document
export interface IUser extends Document {
  firstName?: string;
  lastName?: string;
  email: string;
  password?: string;
  role: "user" | "admin" | "expert";
  provider?: string;
}

// Create the schema
const userSchema = new Schema<IUser>(
  {
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    role: {
      type: String,
      require: true,
      enum: ["user", "admin", "expert"],
      default: "user", // Set default role
      required: true,
    },
    provider: { type: String },
  },
  {
    timestamps: true,
  }
);

// Create and export the model
export const User =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
