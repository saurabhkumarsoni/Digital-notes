import mongoose from "mongoose";
import Template, { ITemplate, ITemplateVariable } from "../models/templateModel";
import Note from "../models/noteModel";

export interface CreateTemplateInput {
  name: string;
  description: string;
  content: string;
  contentType?: string;
  category: string;
  tags?: string[];
  variables?: ITemplateVariable[];
  isPublic?: boolean;
  createdBy: string | mongoose.Types.ObjectId;
}

export interface UpdateTemplateInput {
  name?: string;
  description?: string;
  content?: string;
  contentType?: string;
  category?: string;
  tags?: string[];
  variables?: ITemplateVariable[];
  isPublic?: boolean;
}

export interface GetTemplatesQuery {
  category?: string;
  tags?: string[];
  search?: string;
  isPublic?: boolean;
  createdBy?: string | mongoose.Types.ObjectId;
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: "asc" | "desc";
}

export interface CreateNoteFromTemplateInput {
  templateId: string;
  userId: string | mongoose.Types.ObjectId;
  variables?: Record<string, string>;
  customName?: string;
}

export class TemplateService {
  /**
   * Create a new template
   */
  async createTemplate(input: CreateTemplateInput): Promise<ITemplate> {
    const template = await Template.create(input);
    return template;
  }

  /**
   * Get templates with filters
   */
  async getTemplates(query: GetTemplatesQuery): Promise<{
    templates: any[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const {
      category,
      tags,
      search,
      isPublic,
      createdBy,
      page = 1,
      limit = 20,
      sortBy = "createdAt",
      order = "desc",
    } = query;

    const filter: any = {};

    if (category) {
      filter.category = category;
    }

    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (isPublic !== undefined) {
      filter.isPublic = isPublic;
    }

    if (createdBy) {
      filter.createdBy = createdBy;
    }

    const sortOrder = order === "asc" ? 1 : -1;
    const sortOptions: any = { [sortBy]: sortOrder };

    const skip = (page - 1) * limit;

    try {
      const [templates, total] = await Promise.all([
        Template.find(filter)
          .populate({
            path: "createdBy",
            select: "firstName lastName email",
            // Gracefully handle invalid ObjectIds from seed data
            options: { strictPopulate: false }
          })
          .sort(sortOptions)
          .skip(skip)
          .limit(limit)
          .lean(),
        Template.countDocuments(filter),
      ]);

      const totalPages = Math.ceil(total / limit);

      return {
        templates,
        total,
        page,
        totalPages,
      };
    } catch (error: any) {
      // If database has templates with invalid createdBy ObjectIds, return empty result
      // This can happen from old seed data before proper user model setup
      if (error.name === 'CastError' && error.path === 'createdBy') {
        console.warn('Templates have invalid createdBy values - returning empty list. Run cleanup script to fix.');
        return {
          templates: [],
          total: 0,
          page,
          totalPages: 0,
        };
      }
      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Get template by ID
   */
  async getTemplateById(templateId: string): Promise<ITemplate | null> {
    const template = await Template.findById(templateId).populate("createdBy", "firstName lastName email");
    return template;
  }

  /**
   * Update template
   */
  async updateTemplate(templateId: string, userId: string | mongoose.Types.ObjectId, input: UpdateTemplateInput): Promise<ITemplate> {
    const template = await Template.findById(templateId);

    if (!template) {
      throw new Error("Template not found");
    }

    // Check ownership
    if (template.createdBy.toString() !== userId) {
      throw new Error("You don't have permission to update this template");
    }

    Object.assign(template, input);
    await template.save();

    return template;
  }

  /**
   * Delete template
   */
  async deleteTemplate(templateId: string, userId: string | mongoose.Types.ObjectId): Promise<void> {
    const template = await Template.findById(templateId);

    if (!template) {
      throw new Error("Template not found");
    }

    // Check ownership
    if (template.createdBy.toString() !== userId) {
      throw new Error("You don't have permission to delete this template");
    }

    await Template.deleteOne({ _id: templateId });
  }

  /**
   * Save note as template
   */
  async saveNoteAsTemplate(
    noteId: string,
    userId: string | mongoose.Types.ObjectId,
    templateData: Partial<CreateTemplateInput>
  ): Promise<ITemplate> {
    // Get the note
    const note = await Note.findOne({ _id: noteId, userId });

    if (!note) {
      throw new Error("Note not found or you don't have permission");
    }

    // Create template from note
    const template = await Template.create({
      name: templateData.name || note.name,
      description: templateData.description || `Template created from note: ${note.name}`,
      content: note.content,
      contentType: note.contentType || "plain",
      category: templateData.category || "Other",
      tags: templateData.tags || [],
      variables: templateData.variables || [],
      isPublic: templateData.isPublic || false,
      createdBy: userId,
    });

    return template;
  }

  /**
   * Create note from template
   */
  async createNoteFromTemplate(input: CreateNoteFromTemplateInput): Promise<any> {
    const { templateId, userId, variables, customName } = input;

    const template = await Template.findById(templateId);

    if (!template) {
      throw new Error("Template not found");
    }

    // Check if template is accessible (public or owned by user)
    if (!template.isPublic && template.createdBy.toString() !== userId) {
      throw new Error("You don't have permission to use this template");
    }

    // Replace variables in content
    let content = template.content;
    let name = customName || template.name;

    if (variables) {
      // Replace {{variableName}} with values
      Object.entries(variables).forEach(([key, value]) => {
        const regex = new RegExp(`{{\\s*${key}\\s*}}`, "g");
        content = content.replace(regex, value);
        name = name.replace(regex, value);
      });
    }

    // Create note
    const note = await Note.create({
      name,
      content,
      contentType: template.contentType,
      userId,
      category: "Personal", // Default category
      priority: "Medium",
      color: "#fff1a8",
    });

    // Increment usage count
    template.usageCount += 1;
    await template.save();

    return note;
  }

  /**
   * Get popular templates
   */
  async getPopularTemplates(limit = 10): Promise<ITemplate[]> {
    const templates = await Template.find({ isPublic: true })
      .populate("createdBy", "firstName lastName")
      .sort({ usageCount: -1 })
      .limit(limit);

    return templates;
  }

  /**
   * Extract variables from template content
   * Finds all {{variableName}} patterns
   */
  extractVariables(content: string): ITemplateVariable[] {
    const regex = /{{(\w+)}}/g;
    const matches = content.matchAll(regex);
    const variables: ITemplateVariable[] = [];
    const seen = new Set<string>();

    for (const match of matches) {
      const name = match[1];
      if (!seen.has(name)) {
        seen.add(name);
        variables.push({
          name,
          placeholder: `Enter ${name}`,
          defaultValue: "",
        });
      }
    }

    return variables;
  }
}

export default new TemplateService();
