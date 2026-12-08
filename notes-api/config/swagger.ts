import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { join } from "node:path";
import {
  NOTE_CATEGORIES,
  NOTE_COLORS,
  NOTE_CONTENT_MAX_LENGTH,
  NOTE_CONTENT_MIN_LENGTH,
  NOTE_PRIORITIES,
  NOTE_TITLE_MAX_LENGTH,
  NOTE_TITLE_MIN_LENGTH,
} from "@/models/noteModel";

export const swaggerSpec = swaggerJsDoc({
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Notes API",
      version: "1.0.0",
      description: "API for managing notes and user profiles",
    },
    servers: [{ url: process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 5000}` }],
    tags: [
      { name: "Auth", description: "Registration, login, and profile management" },
      { name: "Admin", description: "Admin-only user management" },
      { name: "Notes", description: "Create, search, and manage notes" },
      { name: "Sharing", description: "Share notes and manage permissions" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
      schemas: {
        ApiError: {
          type: "object",
          properties: {
            message: { type: "string" },
            error: { type: "string" },
            status: { type: "integer" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
          additionalProperties: true,
        },
        TokenResponse: {
          type: "object",
          required: ["token"],
          properties: { token: { type: "string" } },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["email", "password", "firstName", "lastName", "userId"],
          properties: {
            email: { type: "string", format: "email", example: "user@example.com" },
            password: { type: "string", format: "password", minLength: 6 },
            firstName: { type: "string", example: "John" },
            lastName: { type: "string", example: "Doe" },
            userId: { type: "string", example: "johndoe01" },
          },
        },
        UserProfile: {
          type: "object",
          required: ["id", "email", "firstName", "lastName", "userId", "profileImage", "role"],
          properties: {
            id: { type: "string" },
            email: { type: "string", format: "email" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            userId: { type: "string" },
            profileImage: { type: "string", nullable: true },
            role: { type: "string", enum: ["user", "admin"] },
          },
        },
        ProfileUpdateRequest: {
          type: "object",
          minProperties: 1,
          properties: {
            firstName: { type: "string", minLength: 1, maxLength: 60 },
            lastName: { type: "string", minLength: 1, maxLength: 60 },
            userId: { type: "string", minLength: 1, maxLength: 40 },
          },
        },
        NoteFields: {
          type: "object",
          properties: {
            name: { type: "string", minLength: NOTE_TITLE_MIN_LENGTH, maxLength: NOTE_TITLE_MAX_LENGTH },
            content: { type: "string", minLength: NOTE_CONTENT_MIN_LENGTH, maxLength: NOTE_CONTENT_MAX_LENGTH },
            category: { type: "string", enum: NOTE_CATEGORIES },
            priority: { type: "string", enum: NOTE_PRIORITIES },
            color: { type: "string", enum: NOTE_COLORS },
            reminderAt: { type: "string", format: "date-time", nullable: true },
            isPinned: { type: "boolean" },
            isImportant: { type: "boolean" },
            isArchived: { type: "boolean" },
          },
        },
        CreateNoteRequest: {
          allOf: [
            { $ref: "#/components/schemas/NoteFields" },
            { type: "object", required: ["name", "content"] },
          ],
        },
        UpdateNoteRequest: {
          allOf: [
            { $ref: "#/components/schemas/NoteFields" },
            { type: "object", minProperties: 1 },
          ],
        },
        Note: {
          allOf: [
            { $ref: "#/components/schemas/NoteFields" },
            {
              type: "object",
              required: [
                "_id",
                "name",
                "content",
                "category",
                "priority",
                "color",
                "reminderAt",
                "isPinned",
                "isImportant",
                "isArchived",
                "userId",
                "createdAt",
                "updatedAt",
              ],
              properties: {
                _id: { type: "string" },
                userId: { type: "string" },
                createdAt: { type: "string", format: "date-time" },
                updatedAt: { type: "string", format: "date-time" },
                __v: { type: "integer" },
              },
            },
          ],
        },
        NotesPage: {
          type: "object",
          required: ["notes", "total", "page", "totalPages"],
          properties: {
            notes: { type: "array", items: { $ref: "#/components/schemas/Note" } },
            total: { type: "integer", minimum: 0 },
            page: { type: "integer", minimum: 1 },
            totalPages: { type: "integer", minimum: 0 },
          },
        },
        MessageResponse: {
          type: "object",
          properties: { message: { type: "string" } },
        },
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            email: { type: "string", format: "email" },
            firstName: { type: "string" },
            lastName: { type: "string" },
            userId: { type: "string" },
          },
        },
      },
      parameters: {
        Search: {
          in: "query",
          name: "search",
          schema: { type: "string", maxLength: 100 },
          description: "Search note titles and content",
        },
        Query: {
          in: "query",
          name: "query",
          schema: { type: "string", maxLength: 100 },
          description: "Search note titles and content",
        },
        FromDate: {
          in: "query",
          name: "fromDate",
          schema: { type: "string", format: "date" },
        },
        ToDate: {
          in: "query",
          name: "toDate",
          schema: { type: "string", format: "date" },
        },
        Page: {
          in: "query",
          name: "page",
          schema: { type: "integer", minimum: 1, default: 1 },
        },
        Limit: {
          in: "query",
          name: "limit",
          schema: { type: "integer", minimum: 1, maximum: 100, default: 12 },
        },
        SortBy: {
          in: "query",
          name: "sortBy",
          schema: { type: "string", enum: ["createdAt", "updatedAt", "name"], default: "createdAt" },
        },
        Order: {
          in: "query",
          name: "order",
          schema: { type: "string", enum: ["asc", "desc"], default: "desc" },
        },
        View: {
          in: "query",
          name: "view",
          schema: { type: "string", enum: ["all", "pinned", "important", "archived"], default: "all" },
        },
        NoteId: {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
          description: "MongoDB note ID",
        },
      },
      responses: {
        ValidationError: {
          description: "Request data is invalid",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
        Unauthorized: {
          description: "Authentication is required or the token is invalid",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
        NotFound: {
          description: "The requested resource was not found",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
        BadRequest: {
          description: "Bad request or validation error",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
        ServerError: {
          description: "Unexpected server error",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  failOnErrors: true,
  apis: [join(process.cwd(), "docs", "swagger", "*.yaml")],
});

export const swaggerDocs = {
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(swaggerSpec),
};
