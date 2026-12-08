import { Server as SocketIOServer, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import CollaborationSession from "../models/collaborationSessionModel";
import sharingService from "./sharingService";
import Note from "../models/noteModel";

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  userName?: string;
}

export interface EditOperation {
  noteId: string;
  position: number;
  insertText?: string;
  deleteCount?: number;
  timestamp: number;
}

export interface CursorUpdate {
  noteId: string;
  position: number;
  selection?: { start: number; end: number };
}

export class CollaborationService {
  private io: SocketIOServer | null = null;

  /**
   * Initialize Socket.IO server
   */
  initialize(io: SocketIOServer): void {
    this.io = io;

    // Authentication middleware
    io.use(async (socket: AuthenticatedSocket, next) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace("Bearer ", "");

        if (!token) {
          return next(new Error("Authentication token missing"));
        }

        const decoded = jwt.verify(token, env.JWT_SECRET) as any;
        socket.userId = decoded.userId;
        socket.userName = decoded.name || "User";

        next();
      } catch (error) {
        next(new Error("Invalid token"));
      }
    });

    // Connection handler
    io.on("connection", (socket: AuthenticatedSocket) => {
      console.log(`User ${socket.userId} connected: ${socket.id}`);

      // Join note room
      socket.on("join-note", async (noteId: string) => {
        await this.handleJoinNote(socket, noteId);
      });

      // Leave note room
      socket.on("leave-note", async (noteId: string) => {
        await this.handleLeaveNote(socket, noteId);
      });

      // Edit operation
      socket.on("edit", async (data: EditOperation) => {
        await this.handleEdit(socket, data);
      });

      // Cursor movement
      socket.on("cursor-move", async (data: CursorUpdate) => {
        await this.handleCursorMove(socket, data);
      });

      // Selection change
      socket.on("selection-change", async (data: CursorUpdate) => {
        await this.handleSelectionChange(socket, data);
      });

      // Disconnect
      socket.on("disconnect", async () => {
        await this.handleDisconnect(socket);
      });
    });
  }

  /**
   * Handle user joining a note
   */
  private async handleJoinNote(socket: AuthenticatedSocket, noteId: string): Promise<void> {
    try {
      const userId = socket.userId!;

      // Check permission
      const permission = await sharingService.checkPermission(noteId, userId);

      if (!permission.hasAccess) {
        socket.emit("error", { message: "No access to this note" });
        return;
      }

      // Join room
      socket.join(`note-${noteId}`);

      // Create session
      await CollaborationSession.create({
        noteId,
        userId,
        socketId: socket.id,
        joinedAt: new Date(),
        lastActivityAt: new Date(),
      });

      // Get active users
      const activeSessions = await CollaborationSession.find({ noteId }).populate("userId", "firstName lastName");

      // Notify others
      socket.to(`note-${noteId}`).emit("user-joined", {
        userId,
        userName: socket.userName,
        socketId: socket.id,
      });

      // Send active users to the new joiner
      socket.emit("active-users", {
        users: activeSessions.map((s) => ({
          userId: s.userId,
          socketId: s.socketId,
          cursorPosition: s.cursorPosition,
          selection: s.selection,
        })),
      });

      console.log(`User ${userId} joined note ${noteId}`);
    } catch (error) {
      console.error("Error joining note:", error);
      socket.emit("error", { message: "Failed to join note" });
    }
  }

  /**
   * Handle user leaving a note
   */
  private async handleLeaveNote(socket: AuthenticatedSocket, noteId: string): Promise<void> {
    try {
      socket.leave(`note-${noteId}`);

      // Remove session
      await CollaborationSession.deleteOne({ socketId: socket.id });

      // Notify others
      socket.to(`note-${noteId}`).emit("user-left", {
        userId: socket.userId,
        socketId: socket.id,
      });

      console.log(`User ${socket.userId} left note ${noteId}`);
    } catch (error) {
      console.error("Error leaving note:", error);
    }
  }

  /**
   * Handle edit operation
   */
  private async handleEdit(socket: AuthenticatedSocket, data: EditOperation): Promise<void> {
    try {
      const { noteId, position, insertText, deleteCount, timestamp } = data;

      // Update session activity
      await CollaborationSession.updateOne({ socketId: socket.id }, { lastActivityAt: new Date() });

      // Broadcast edit to others in the room
      socket.to(`note-${noteId}`).emit("edit-applied", {
        userId: socket.userId,
        socketId: socket.id,
        position,
        insertText,
        deleteCount,
        timestamp,
      });

      // Note: In production, you'd apply Operational Transformation here
      // For now, we're doing simple last-write-wins
    } catch (error) {
      console.error("Error handling edit:", error);
      socket.emit("error", { message: "Failed to process edit" });
    }
  }

  /**
   * Handle cursor movement
   */
  private async handleCursorMove(socket: AuthenticatedSocket, data: CursorUpdate): Promise<void> {
    try {
      const { noteId, position } = data;

      // Update session
      await CollaborationSession.updateOne(
        { socketId: socket.id },
        {
          cursorPosition: position,
          lastActivityAt: new Date(),
        }
      );

      // Broadcast to others
      socket.to(`note-${noteId}`).emit("cursor-moved", {
        userId: socket.userId,
        socketId: socket.id,
        position,
      });
    } catch (error) {
      console.error("Error handling cursor move:", error);
    }
  }

  /**
   * Handle selection change
   */
  private async handleSelectionChange(socket: AuthenticatedSocket, data: CursorUpdate): Promise<void> {
    try {
      const { noteId, selection } = data;

      // Update session
      await CollaborationSession.updateOne(
        { socketId: socket.id },
        {
          selection,
          lastActivityAt: new Date(),
        }
      );

      // Broadcast to others
      socket.to(`note-${noteId}`).emit("selection-changed", {
        userId: socket.userId,
        socketId: socket.id,
        selection,
      });
    } catch (error) {
      console.error("Error handling selection change:", error);
    }
  }

  /**
   * Handle disconnect
   */
  private async handleDisconnect(socket: AuthenticatedSocket): Promise<void> {
    try {
      // Find user's session
      const session = await CollaborationSession.findOne({ socketId: socket.id });

      if (session) {
        // Notify others in the room
        socket.to(`note-${session.noteId}`).emit("user-left", {
          userId: socket.userId,
          socketId: socket.id,
        });

        // Remove session
        await CollaborationSession.deleteOne({ socketId: socket.id });
      }

      console.log(`User ${socket.userId} disconnected: ${socket.id}`);
    } catch (error) {
      console.error("Error handling disconnect:", error);
    }
  }

  /**
   * Get active users for a note
   */
  async getActiveUsers(noteId: string): Promise<any[]> {
    const sessions = await CollaborationSession.find({ noteId }).populate("userId", "firstName lastName email");

    return sessions.map((s) => ({
      userId: s.userId,
      socketId: s.socketId,
      cursorPosition: s.cursorPosition,
      selection: s.selection,
      joinedAt: s.joinedAt,
      lastActivityAt: s.lastActivityAt,
    }));
  }
}

export default new CollaborationService();
