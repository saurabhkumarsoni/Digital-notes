import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "@/config/db";
import Note from "@/models/noteModel";
import User from "@/models/userModel";

interface DemoAccount {
  email: string;
  userId: string;
  password: string;
  firstName: string;
  lastName: string;
  role: "user" | "admin";
}

const sampleNotes = [
  {
    name: "Welcome to NotesApp",
    content: "Use this note to capture an idea, a reminder, or something you want to remember.",
    category: "Personal",
    priority: "Medium",
    color: "#fff1a8",
    isPinned: true,
    isImportant: false,
  },
  {
    name: "Project planning",
    content: "Write down the next steps, decisions, and questions for the project here.",
    category: "Work",
    priority: "High",
    color: "#d3f1df",
    isPinned: false,
    isImportant: true,
  },
  {
    name: "Ideas to explore",
    content: "Keep interesting ideas here and come back to them when you have time.",
    category: "Ideas",
    priority: "Low",
    color: "#d8e8ff",
    isPinned: false,
    isImportant: false,
  },
] as const;

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} must be set before seeding demo users`);
  return value;
}

function demoAccounts(): DemoAccount[] {
  return [
    {
      email: requiredEnv("DEMO_ADMIN_EMAIL").toLowerCase(),
      userId: requiredEnv("DEMO_ADMIN_USER_ID"),
      password: requiredEnv("DEMO_ADMIN_PASSWORD"),
      firstName: "Demo",
      lastName: "Admin",
      role: "admin",
    },
    {
      email: requiredEnv("DEMO_USER_EMAIL").toLowerCase(),
      userId: requiredEnv("DEMO_USER_ID"),
      password: requiredEnv("DEMO_USER_PASSWORD"),
      firstName: "Demo",
      lastName: "Member",
      role: "user",
    },
  ];
}

function ensureLocalDatabase(): void {
  const host = new URL(requiredEnv("MONGO_URI")).hostname;
  if (!(["localhost", "127.0.0.1", "::1"].includes(host))) {
    throw new Error("Demo accounts can only be seeded into a local MongoDB database");
  }
}

async function seedDemoUsers(): Promise<void> {
  ensureLocalDatabase();
  const accounts = demoAccounts();
  await connectDB();

  const existingUsers = await Promise.all(
    accounts.map((account) => User.findOne({ email: account.email })),
  );

  for (let index = 0; index < accounts.length; index++) {
    const account = accounts[index];
    const existingUser = existingUsers[index];
    const userIdOwner = await User.findOne({ userId: account.userId }).select("_id");

    if (existingUser && existingUser.userId !== account.userId) {
      throw new Error(`Demo email ${account.email} already belongs to a different account`);
    }
    if (userIdOwner && (!existingUser || !userIdOwner._id.equals(existingUser._id))) {
      throw new Error(`Demo username ${account.userId} is already in use`);
    }
  }

  for (let index = 0; index < accounts.length; index++) {
    const account = accounts[index];
    const existingUser = existingUsers[index];

    if (existingUser) {
      existingUser.role = account.role;
      await existingUser.save();
      const notesAdded = await seedNotes(existingUser._id);
      console.log(`Updated demo ${account.role} account: ${account.email}; added ${notesAdded} sample notes`);
      continue;
    }

    const user = await User.create(account);
    const notesAdded = await seedNotes(user._id);
    console.log(`Created demo ${account.role} account: ${account.email}; added ${notesAdded} sample notes`);
  }
}

async function seedNotes(userId: mongoose.Types.ObjectId): Promise<number> {
  const noteCount = await Note.countDocuments({ userId });
  if (noteCount > 0) return 0;

  await Note.insertMany(sampleNotes.map((note) => ({ ...note, userId })));
  return sampleNotes.length;
}

seedDemoUsers()
  .catch((error: unknown) => {
    console.error("Could not seed demo users:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
