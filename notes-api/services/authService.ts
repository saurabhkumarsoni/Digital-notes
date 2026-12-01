import jwt from "jsonwebtoken";
import User from "@/models/userModel";
import type { IUserDocument, IUser } from "@/models/userModel";
import ServiceError from "@/services/serviceError";

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return secret;
}

function createToken(user: IUserDocument, secret: string): string {
  return jwt.sign(
    {
      id: user._id,
      userId: user.userId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    },
    secret,
    { expiresIn: "1d" },
  );
}

export async function registerUser(details: Omit<IUser, "password" | "role"> & { password: string }): Promise<string> {
  const secret = jwtSecret();
  const existingEmail = await User.findOne({ email: details.email }).select("_id");
  if (existingEmail) throw new ServiceError(400, "Email already exists");

  const user = await User.create({ ...details, role: "user" });
  return createToken(user, secret);
}

export async function loginUser(email: string, password: string): Promise<string> {
  const secret = jwtSecret();
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ServiceError(401, "Invalid credentials");
  }
  return createToken(user, secret);
}

