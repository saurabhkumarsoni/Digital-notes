import { Request, Response } from "express";
import exportService from "../services/exportService";
import { createExportSchema } from "../validators/exportValidator";
import { ZodError } from "zod";

/**
 * @route POST /api/exports
 * @desc Create a new export job
 */
export const createExport = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const validatedData = createExportSchema.parse(req.body);

    const job = await exportService.createExport({
      userId,
      ...validatedData,
    });

    res.status(201).json({
      success: true,
      message: "Export job created successfully",
      data: {
        jobId: job._id,
        status: job.status,
        format: job.format,
        downloadUrl: job.downloadUrl,
      },
    });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.issues,
      });
      return;
    }

    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to create export",
    });
  }
};

/**
 * @route GET /api/exports/:jobId
 * @desc Get export job status
 */
export const getExportStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { jobId: jobIdParam } = req.params;
    const jobId = Array.isArray(jobIdParam) ? jobIdParam[0] : jobIdParam;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const job = await exportService.getExportJob(jobId, userId);

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Export job not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        jobId: job._id,
        status: job.status,
        format: job.format,
        downloadUrl: job.downloadUrl,
        createdAt: job.createdAt,
        completedAt: job.completedAt,
        expiresAt: job.expiresAt,
        error: job.error,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get export status",
    });
  }
};

/**
 * @route GET /api/exports
 * @desc Get user's export jobs
 */
export const getUserExports = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const jobs = await exportService.getUserExports(userId);

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to get export jobs",
    });
  }
};

/**
 * @route GET /api/exports/:jobId/download
 * @desc Download export file
 */
export const downloadExport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { jobId: jobIdParam } = req.params;
    const jobId = Array.isArray(jobIdParam) ? jobIdParam[0] : jobIdParam;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const { filePath, format } = await exportService.getExportFile(jobId, userId);

    // Set content type based on format
    const contentTypes: Record<string, string> = {
      pdf: "application/pdf",
      html: "text/html",
      markdown: "text/markdown",
      zip: "application/zip",
    };

    const extensions: Record<string, string> = {
      pdf: "pdf",
      html: "html",
      markdown: "md",
      zip: "zip",
    };

    res.setHeader("Content-Type", contentTypes[format] || "application/octet-stream");
    res.setHeader("Content-Disposition", `attachment; filename="notes-export.${extensions[format]}"`);

    res.sendFile(filePath);
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to download export",
    });
  }
};
