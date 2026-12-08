import "dotenv/config";
import mongoose from "mongoose";
import { env } from "./config/env";
import Template from "./models/templateModel";
import User from "./models/userModel";
import logger from "./utils/logger";

const templates = [
  {
    name: "Daily Standup Meeting",
    description: "Template for daily standup meetings with team updates",
    content: `# Daily Standup - {{date}}

## Attendees
- {{attendees}}

## Yesterday's Progress
- {{yesterday}}

## Today's Plan
- {{today}}

## Blockers
- {{blockers}}

## Notes
{{notes}}`,
    contentType: "markdown",
    category: "Meeting Notes",
    tags: ["standup", "meeting", "agile"],
    variables: [
      { name: "date", placeholder: "Enter date", defaultValue: new Date().toLocaleDateString() },
      { name: "attendees", placeholder: "List attendees", defaultValue: "" },
      { name: "yesterday", placeholder: "What was accomplished yesterday", defaultValue: "" },
      { name: "today", placeholder: "What's planned for today", defaultValue: "" },
      { name: "blockers", placeholder: "Any blockers or issues", defaultValue: "None" },
      { name: "notes", placeholder: "Additional notes", defaultValue: "" },
    ],
    isPublic: true,
  },
  {
    name: "Project Plan Template",
    description: "Comprehensive project planning template with milestones and deliverables",
    content: `# Project: {{projectName}}

## Overview
{{overview}}

## Objectives
- {{objectives}}

## Timeline
- Start Date: {{startDate}}
- End Date: {{endDate}}

## Milestones
1. {{milestone1}}
2. {{milestone2}}
3. {{milestone3}}

## Deliverables
- {{deliverables}}

## Resources
- Team: {{team}}
- Budget: {{budget}}

## Risks
- {{risks}}

## Success Criteria
{{successCriteria}}`,
    contentType: "markdown",
    category: "Project Plan",
    tags: ["project", "planning", "management"],
    variables: [
      { name: "projectName", placeholder: "Enter project name", defaultValue: "" },
      { name: "overview", placeholder: "Project overview", defaultValue: "" },
      { name: "objectives", placeholder: "Project objectives", defaultValue: "" },
      { name: "startDate", placeholder: "Start date", defaultValue: "" },
      { name: "endDate", placeholder: "End date", defaultValue: "" },
      { name: "milestone1", placeholder: "First milestone", defaultValue: "" },
      { name: "milestone2", placeholder: "Second milestone", defaultValue: "" },
      { name: "milestone3", placeholder: "Third milestone", defaultValue: "" },
      { name: "deliverables", placeholder: "List deliverables", defaultValue: "" },
      { name: "team", placeholder: "Team members", defaultValue: "" },
      { name: "budget", placeholder: "Budget details", defaultValue: "" },
      { name: "risks", placeholder: "Potential risks", defaultValue: "" },
      { name: "successCriteria", placeholder: "Success criteria", defaultValue: "" },
    ],
    isPublic: true,
  },
  {
    name: "Weekly To-Do List",
    description: "Organize your weekly tasks by priority",
    content: `# Week of {{weekStart}}

## 🔥 High Priority
- [ ] {{highPriority1}}
- [ ] {{highPriority2}}
- [ ] {{highPriority3}}

## 📋 Medium Priority
- [ ] {{mediumPriority1}}
- [ ] {{mediumPriority2}}
- [ ] {{mediumPriority3}}

## ⏰ Low Priority
- [ ] {{lowPriority1}}
- [ ] {{lowPriority2}}

## 📝 Notes
{{notes}}`,
    contentType: "markdown",
    category: "To-Do List",
    tags: ["todo", "tasks", "productivity"],
    variables: [
      { name: "weekStart", placeholder: "Week start date", defaultValue: "" },
      { name: "highPriority1", placeholder: "High priority task 1", defaultValue: "" },
      { name: "highPriority2", placeholder: "High priority task 2", defaultValue: "" },
      { name: "highPriority3", placeholder: "High priority task 3", defaultValue: "" },
      { name: "mediumPriority1", placeholder: "Medium priority task 1", defaultValue: "" },
      { name: "mediumPriority2", placeholder: "Medium priority task 2", defaultValue: "" },
      { name: "mediumPriority3", placeholder: "Medium priority task 3", defaultValue: "" },
      { name: "lowPriority1", placeholder: "Low priority task 1", defaultValue: "" },
      { name: "lowPriority2", placeholder: "Low priority task 2", defaultValue: "" },
      { name: "notes", placeholder: "Additional notes", defaultValue: "" },
    ],
    isPublic: true,
  },
  {
    name: "Daily Journal Entry",
    description: "Reflect on your day with this daily journal template",
    content: `# Journal Entry - {{date}}

## 🌅 Morning
How I felt waking up: {{morningFeeling}}

Today's intention: {{intention}}

## ☀️ Afternoon
What happened today:
{{afternoon}}

## 🌙 Evening
Gratitude:
- {{gratitude1}}
- {{gratitude2}}
- {{gratitude3}}

Lessons learned:
{{lessons}}

Tomorrow's focus:
{{tomorrow}}

## Mood: {{mood}} / 10`,
    contentType: "markdown",
    category: "Daily Journal",
    tags: ["journal", "personal", "reflection"],
    variables: [
      { name: "date", placeholder: "Enter date", defaultValue: new Date().toLocaleDateString() },
      { name: "morningFeeling", placeholder: "How you felt", defaultValue: "" },
      { name: "intention", placeholder: "Today's intention", defaultValue: "" },
      { name: "afternoon", placeholder: "What happened", defaultValue: "" },
      { name: "gratitude1", placeholder: "What you're grateful for", defaultValue: "" },
      { name: "gratitude2", placeholder: "Second gratitude", defaultValue: "" },
      { name: "gratitude3", placeholder: "Third gratitude", defaultValue: "" },
      { name: "lessons", placeholder: "What you learned", defaultValue: "" },
      { name: "tomorrow", placeholder: "Tomorrow's focus", defaultValue: "" },
      { name: "mood", placeholder: "Rate your mood 1-10", defaultValue: "7" },
    ],
    isPublic: true,
  },
  {
    name: "Recipe Template",
    description: "Document your favorite recipes",
    content: `# {{recipeName}}

## Info
- **Prep Time:** {{prepTime}}
- **Cook Time:** {{cookTime}}
- **Servings:** {{servings}}
- **Difficulty:** {{difficulty}}

## Ingredients
{{ingredients}}

## Instructions
{{instructions}}

## Notes
{{notes}}

## Tags
{{tags}}`,
    contentType: "markdown",
    category: "Recipe",
    tags: ["recipe", "cooking", "food"],
    variables: [
      { name: "recipeName", placeholder: "Recipe name", defaultValue: "" },
      { name: "prepTime", placeholder: "Prep time", defaultValue: "15 min" },
      { name: "cookTime", placeholder: "Cook time", defaultValue: "30 min" },
      { name: "servings", placeholder: "Number of servings", defaultValue: "4" },
      { name: "difficulty", placeholder: "Difficulty level", defaultValue: "Medium" },
      { name: "ingredients", placeholder: "List ingredients", defaultValue: "" },
      { name: "instructions", placeholder: "Step-by-step instructions", defaultValue: "" },
      { name: "notes", placeholder: "Additional notes", defaultValue: "" },
      { name: "tags", placeholder: "Tags (e.g., vegetarian)", defaultValue: "" },
    ],
    isPublic: true,
  },
  {
    name: "Bug Report Template",
    description: "Standard bug report format for development teams",
    content: `# 🐛 Bug Report: {{bugTitle}}

## Description
{{description}}

## Steps to Reproduce
1. {{step1}}
2. {{step2}}
3. {{step3}}

## Expected Behavior
{{expected}}

## Actual Behavior
{{actual}}

## Environment
- **Browser:** {{browser}}
- **OS:** {{os}}
- **Version:** {{version}}

## Screenshots
{{screenshots}}

## Priority
{{priority}}

## Additional Context
{{context}}`,
    contentType: "markdown",
    category: "Research",
    tags: ["bug", "development", "testing"],
    variables: [
      { name: "bugTitle", placeholder: "Bug title", defaultValue: "" },
      { name: "description", placeholder: "Bug description", defaultValue: "" },
      { name: "step1", placeholder: "First step", defaultValue: "" },
      { name: "step2", placeholder: "Second step", defaultValue: "" },
      { name: "step3", placeholder: "Third step", defaultValue: "" },
      { name: "expected", placeholder: "Expected behavior", defaultValue: "" },
      { name: "actual", placeholder: "Actual behavior", defaultValue: "" },
      { name: "browser", placeholder: "Browser used", defaultValue: "Chrome" },
      { name: "os", placeholder: "Operating system", defaultValue: "Windows" },
      { name: "version", placeholder: "Version number", defaultValue: "" },
      { name: "screenshots", placeholder: "Screenshot links", defaultValue: "N/A" },
      { name: "priority", placeholder: "Priority level", defaultValue: "Medium" },
      { name: "context", placeholder: "Additional context", defaultValue: "" },
    ],
    isPublic: true,
  },
];

async function seedTemplates() {
  try {
    await mongoose.connect(env.MONGO_URI);
    logger.info("Connected to MongoDB");

    // Find the first user (admin) to assign templates to
    const user = await User.findOne({ role: "admin" });
    if (!user) {
      logger.error("No admin user found. Please run seedDemoUsers first.");
      process.exit(1);
    }

    // Clear existing public templates
    await Template.deleteMany({ isPublic: true });
    logger.info("Cleared existing public templates");

    // Insert templates
    const templatesWithUser = templates.map((template) => ({
      ...template,
      createdBy: user._id,
    }));

    await Template.insertMany(templatesWithUser);
    logger.info(`✅ Successfully seeded ${templates.length} templates`);

    await mongoose.disconnect();
    logger.info("Disconnected from MongoDB");
  } catch (error) {
    logger.error("Error seeding templates:", error);
    process.exit(1);
  }
}

seedTemplates();
