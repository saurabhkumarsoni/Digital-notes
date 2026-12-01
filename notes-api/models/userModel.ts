import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  userId: string;
  profileImage?: string | null;
  role: "user" | "admin";
}

export interface IUserMethods {
  comparePassword(password: string): Promise<boolean>;
}

export type IUserDocument = mongoose.HydratedDocument<IUser, IUserMethods>;
type UserModel = mongoose.Model<IUser, object, IUserMethods>;

const SALT_ROUNDS = 10;

const userSchema = new mongoose.Schema<IUser, UserModel, IUserMethods>({
  email: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true, select: false },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  userId: { type: String, required: true, unique: true, trim: true },
  profileImage: { type: String, default: null },
  role: { type: String, enum: ["user", "admin"], default: "user" },
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

userSchema.methods.comparePassword = async function (password: string) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model<IUser, UserModel>("User", userSchema);
export default User;
