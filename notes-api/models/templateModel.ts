import mongoose from "mongoose";
import { NOTE_CONTENT_TYPES, NoteContentType } from "./noteModel";

export const TEMPLATE_CATEGORIES = [
  "Meeting Notes",
  "Project Plan",
  "To-Do List",
  "Daily Journal",
  "Research",
  "Recipe",
  "Travel Plan",
  "Book Notes",
  "Code Snippet",
  "Other",
] as const;

export type TemplateCategory = (typeof TEMPLATE_CATEGORIES)[number];

export interface ITemplateVariable {
  name: string; // Variable name e.g. "date", "projectName"
  placeholder: string; // Display text e.g. "Enter date"
  defaultValue?: string;
}

export interface ITemplate extends mongoose.Document {
  name: string;
  description: string;
  content: string;
  contentType: NoteContentType;
  category: TemplateCategory;
  tags: string[];
  variables: ITemplateVariable[];
  isPublic: boolean;
  createdBy: mongoose.Types.ObjectId;
  usageCount: number;
  thumbnail?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const templateVariableSchema = new mongoose.Schema<ITemplateVariable>(
  {
    name: {
      type: String,
      required: true,
    },
    placeholder: {
      type: String,
      required: true,
    },
    defaultValue: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

const templateSchema = new mongoose.Schema<ITemplate>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    content: {
      type: String,
      required: true,
      maxlength: 50000,
    },
    contentType: {
      type: String,
      enum: NOTE_CONTENT_TYPES,
      default: "plain",
    },
    category: {
      type: String,
      enum: TEMPLATE_CATEGORIES,
      required: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    variables: {
      type: [templateVariableSchema],
      default: [],
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    usageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    thumbnail: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
);

// Indexes for efficient queries
templateSchema.index({ isPublic: 1, category: 1 });
templateSchema.index({ createdBy: 1, createdAt: -1 });
templateSchema.index({ usageCount: -1 }); // For popular templates

const Template = mongoose.model<ITemplate>("Template", templateSchema);
export default Template;
