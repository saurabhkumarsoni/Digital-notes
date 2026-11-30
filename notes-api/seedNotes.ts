import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Note from "./models/noteModel.js";
import User from "./models/userModel.js";

const notesPerUser = 20;
const sampleNotes = [
  { name: "Weekly priorities", content: "Review this week's goals and choose the most important tasks.", category: "Work", priority: "High", color: "#fff1a8" },
  { name: "Ideas to explore", content: "Collect useful ideas and decide which ones are worth exploring.", category: "Ideas", priority: "Medium", color: "#d3f1df" },
  { name: "Meeting follow-up", content: "Write down decisions, owners, and next steps from the meeting.", category: "Meetings", priority: "High", color: "#d8e8ff" },
  { name: "Books to read", content: "Add interesting books and articles to this reading list.", category: "Personal", priority: "Low", color: "#f8d9e8" },
  { name: "Project notes", content: "Keep project details and important updates together in one place.", category: "Work", priority: "Medium", color: "#e7dcfb" },
  { name: "Weekend plans", content: "Plan a relaxing weekend and leave room for something spontaneous.", category: "Personal", priority: "Low", color: "#ffe0c2" },
  { name: "Feature brainstorm", content: "List possible improvements and questions for the next planning session.", category: "Ideas", priority: "Medium", color: "#fff1a8" },
  { name: "Team sync notes", content: "Capture progress, blockers, and topics to revisit with the team.", category: "Meetings", priority: "High", color: "#d3f1df" },
  { name: "Learning goals", content: "Spend a little time each week learning and practicing a new skill.", category: "Personal", priority: "Medium", color: "#d8e8ff" },
  { name: "Shopping reminders", content: "Check household supplies and add anything missing to the list.", category: "Other", priority: "Low", color: "#f8d9e8" },
  { name: "Design review", content: "Review the latest screens and note any accessibility improvements.", category: "Work", priority: "High", color: "#e7dcfb" },
  { name: "Small wins", content: "Remember the progress made today, even when the bigger goal feels far away.", category: "Personal", priority: "Low", color: "#ffe0c2" },
  { name: "Launch checklist", content: "Confirm owners, dates, and final checks before the next release.", category: "Work", priority: "High", color: "#fff1a8" },
  { name: "Gift ideas", content: "Save thoughtful gift ideas before birthdays and special occasions.", category: "Personal", priority: "Low", color: "#d3f1df" },
  { name: "Questions to research", content: "Keep open questions here and add answers as they are discovered.", category: "Ideas", priority: "Medium", color: "#d8e8ff" },
  { name: "Client discussion", content: "Summarize the conversation and send a clear follow-up after the call.", category: "Meetings", priority: "High", color: "#f8d9e8" },
  { name: "Healthy habits", content: "Take a short walk, drink water, and make time for a proper break.", category: "Personal", priority: "Medium", color: "#e7dcfb" },
  { name: "Home tasks", content: "Pick one small home task to finish when there is a little free time.", category: "Other", priority: "Low", color: "#ffe0c2" },
  { name: "Monthly review", content: "Look back at what worked and choose a few priorities for next month.", category: "Work", priority: "Medium", color: "#fff1a8" },
  { name: "Future projects", content: "Save possible projects to revisit when time and resources are available.", category: "Ideas", priority: "Low", color: "#d3f1df" },
] as const;

async function seedNotes(): Promise<void> {
  await connectDB();
  const users = await User.find().select("_id firstName");

  for (const user of users) {
    const currentCount = await Note.countDocuments({ userId: user._id });
    const missingCount = Math.max(0, notesPerUser - currentCount);

    if (missingCount === 0) continue;

    const notes = Array.from({ length: missingCount }, (_, index) => {
      const sample = sampleNotes[index % sampleNotes.length];
      const number = currentCount + index + 1;
      return {
        ...sample,
        name: `${sample.name} ${number}`,
        userId: user._id,
        reminderAt: null,
        isPinned: number % 7 === 0,
        isImportant: number % 5 === 0,
        isArchived: false,
      };
    });

    await Note.insertMany(notes);
    console.log(`${user.firstName}: added ${missingCount} notes.`);
  }
}

seedNotes()
  .catch((error: unknown) => {
    console.error("Could not seed notes:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
