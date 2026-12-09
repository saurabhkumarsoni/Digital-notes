import fs from "fs/promises";
import path from "path";
import puppeteer from "puppeteer";
const archiver = require("archiver");
import { marked } from "marked";
import mongoose from "mongoose";
import ExportJob, { ExportFormat, IExportJob } from "../models/exportJobModel";
import Note from "../models/noteModel";
import exportQueue from "../config/queue";
import { createWriteStream } from "fs";

export interface CreateExportInput {
  userId: string | mongoose.Types.ObjectId;
  noteIds: string[];
  format: ExportFormat;
}

export class ExportService {
  private exportDir = path.join(process.cwd(), "uploads", "exports");

  constructor() {
    // Ensure export directory exists
    this.ensureExportDir();
    // Start processing queue
    this.startQueueProcessor();
  }

  private async ensureExportDir(): Promise<void> {
    try {
      await fs.mkdir(this.exportDir, { recursive: true });
    } catch (error) {
      console.error("Failed to create export directory:", error);
    }
  }

  /**
   * Create export job
   */
  async createExport(input: CreateExportInput): Promise<IExportJob> {
    const { userId, noteIds, format } = input;

    // Verify all notes exist and belong to user
    const notes = await Note.find({
      _id: { $in: noteIds },
      userId,
    });

    if (notes.length !== noteIds.length) {
      throw new Error("Some notes not found or you don't have permission");
    }

    // Create export job
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // 24 hour expiry

    const job = await ExportJob.create({
      userId,
      noteIds,
      format,
      status: "pending",
      expiresAt,
    });

    // Add to queue
    await exportQueue.add({
      jobId: job._id.toString(),
      userId,
      noteIds,
      format,
    });

    return job;
  }

  /**
   * Get export job status
   */
  async getExportJob(jobId: string, userId: string | mongoose.Types.ObjectId): Promise<IExportJob | null> {
    const job = await ExportJob.findOne({ _id: jobId, userId });
    return job;
  }

  /**
   * Get user's export jobs
   */
  async getUserExports(userId: string | mongoose.Types.ObjectId): Promise<IExportJob[]> {
    const jobs = await ExportJob.find({ userId }).sort({ createdAt: -1 }).limit(20);
    return jobs;
  }

  /**
   * Process export job
   */
  private async processExport(jobId: string): Promise<void> {
    const job = await ExportJob.findById(jobId);

    if (!job) {
      throw new Error("Export job not found");
    }

    try {
      job.status = "processing";
      await job.save();

      // Get notes
      const notes = await Note.find({
        _id: { $in: job.noteIds },
        userId: job.userId,
      }).populate("tags");

      if (notes.length === 0) {
        throw new Error("No notes found");
      }

      let filePath: string;

      // Process based on format
      switch (job.format) {
        case "pdf":
          filePath = await this.exportToPDF(notes, jobId);
          break;
        case "html":
          filePath = await this.exportToHTML(notes, jobId);
          break;
        case "markdown":
          filePath = await this.exportToMarkdown(notes, jobId);
          break;
        case "zip":
          filePath = await this.exportToZip(notes, jobId);
          break;
        default:
          throw new Error("Unsupported export format");
      }

      // Update job
      job.status = "completed";
      job.filePath = filePath;
      job.downloadUrl = `/api/exports/${jobId}/download`;
      job.completedAt = new Date();
      await job.save();
    } catch (error) {
      job.status = "failed";
      job.error = error instanceof Error ? error.message : "Unknown error";
      await job.save();
      throw error;
    }
  }

  /**
   * Export to PDF
   */
  private async exportToPDF(notes: any[], jobId: string): Promise<string> {
    const fileName = `export-${jobId}.pdf`;
    const filePath = path.join(this.exportDir, fileName);

    // Generate HTML content
    const htmlContent = this.generateHTMLContent(notes);

    // Launch puppeteer and generate PDF
    const browser = await puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(htmlContent, { waitUntil: "load" });

      await page.pdf({
        path: filePath,
        format: "A4",
        margin: {
          top: "20mm",
          right: "20mm",
          bottom: "20mm",
          left: "20mm",
        },
        printBackground: true,
      });
    } finally {
      await browser.close();
    }

    return filePath;
  }

  /**
   * Export to HTML
   */
  private async exportToHTML(notes: any[], jobId: string): Promise<string> {
    const fileName = `export-${jobId}.html`;
    const filePath = path.join(this.exportDir, fileName);

    const htmlContent = this.generateHTMLContent(notes);
    await fs.writeFile(filePath, htmlContent, "utf-8");

    return filePath;
  }

  /**
   * Export to Markdown
   */
  private async exportToMarkdown(notes: any[], jobId: string): Promise<string> {
    const fileName = `export-${jobId}.md`;
    const filePath = path.join(this.exportDir, fileName);

    let markdown = `# Notes Export\n\nExported on ${new Date().toLocaleString()}\n\n---\n\n`;

    notes.forEach((note, index) => {
      markdown += `## ${index + 1}. ${note.name}\n\n`;
      markdown += `**Category:** ${note.category} | **Priority:** ${note.priority}\n\n`;

      if (note.tags && note.tags.length > 0) {
        markdown += `**Tags:** ${note.tags.map((t: any) => t.name).join(", ")}\n\n`;
      }

      markdown += `${note.content}\n\n`;
      markdown += `---\n\n`;
    });

    await fs.writeFile(filePath, markdown, "utf-8");

    return filePath;
  }

  /**
   * Export to ZIP (multiple files)
   */
  private async exportToZip(notes: any[], jobId: string): Promise<string> {
    const fileName = `export-${jobId}.zip`;
    const filePath = path.join(this.exportDir, fileName);

    return new Promise((resolve, reject) => {
      const output = createWriteStream(filePath);
      const archive = archiver.default("zip", { zlib: { level: 9 } });

      output.on("close", () => resolve(filePath));
      archive.on("error", reject);

      archive.pipe(output);

      // Add each note as a separate markdown file
      notes.forEach((note, index) => {
        const noteContent = `# ${note.name}\n\n**Category:** ${note.category}\n**Priority:** ${note.priority}\n**Created:** ${note.createdAt}\n\n${note.content}`;
        const sanitizedName = note.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
        archive.append(noteContent, { name: `${index + 1}_${sanitizedName}.md` });
      });

      archive.finalize();
    });
  }

  /**
   * Generate HTML content for export
   */
  private generateHTMLContent(notes: any[]): string {
    let html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notes Export</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .note {
            background: white;
            border-radius: 8px;
            padding: 24px;
            margin-bottom: 24px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            page-break-inside: avoid;
        }
        .note-header {
            border-bottom: 2px solid #eee;
            padding-bottom: 12px;
            margin-bottom: 16px;
        }
        .note-title {
            font-size: 24px;
            font-weight: bold;
            margin: 0 0 8px 0;
            color: #2c3e50;
        }
        .note-meta {
            font-size: 14px;
            color: #666;
        }
        .note-content {
            font-size: 16px;
            white-space: pre-wrap;
        }
        .tag {
            display: inline-block;
            background: #e3f2fd;
            color: #1976d2;
            padding: 4px 12px;
            border-radius: 16px;
            font-size: 12px;
            margin-right: 8px;
        }
        .export-header {
            text-align: center;
            padding: 20px;
            background: white;
            border-radius: 8px;
            margin-bottom: 24px;
        }
        @media print {
            body { background: white; }
            .note { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="export-header">
        <h1>Notes Export</h1>
        <p>Exported on ${new Date().toLocaleString()}</p>
        <p>Total Notes: ${notes.length}</p>
    </div>
`;

    notes.forEach((note, index) => {
      const content = note.contentType === "markdown" ? marked.parse(note.content) : note.content;

      html += `
    <div class="note">
        <div class="note-header">
            <h2 class="note-title">${index + 1}. ${this.escapeHtml(note.name)}</h2>
            <div class="note-meta">
                <strong>Category:</strong> ${note.category} |
                <strong>Priority:</strong> ${note.priority} |
                <strong>Created:</strong> ${new Date(note.createdAt).toLocaleDateString()}
            </div>
        </div>
`;

      if (note.tags && note.tags.length > 0) {
        html += `<div style="margin-bottom: 12px;">`;
        note.tags.forEach((tag: any) => {
          html += `<span class="tag">${this.escapeHtml(tag.name)}</span>`;
        });
        html += `</div>`;
      }

      html += `
        <div class="note-content">${content}</div>
    </div>
`;
    });

    html += `
</body>
</html>`;

    return html;
  }

  /**
   * Escape HTML
   */
  private escapeHtml(text: string): string {
    const map: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }

  /**
   * Start queue processor
   */
  private startQueueProcessor(): void {
    exportQueue.process(async (job) => {
      const { jobId } = job.data;
      await this.processExport(jobId);
    });

    exportQueue.on("completed", (job) => {
      console.log(`Export job ${job.id} completed`);
    });

    exportQueue.on("failed", (job, err) => {
      console.error(`Export job ${job?.id} failed:`, err);
    });
  }

  /**
   * Download export file
   */
  async getExportFile(jobId: string, userId: string | mongoose.Types.ObjectId): Promise<{ filePath: string; format: string }> {
    const job = await ExportJob.findOne({ _id: jobId, userId });

    if (!job) {
      throw new Error("Export job not found");
    }

    if (job.status !== "completed") {
      throw new Error("Export is not ready yet");
    }

    if (!job.filePath) {
      throw new Error("Export file not found");
    }

    return {
      filePath: job.filePath,
      format: job.format,
    };
  }
}

export default new ExportService();
