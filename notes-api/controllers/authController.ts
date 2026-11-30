import type { Request, Response } from "express";
import { loginUser, registerUser } from "../services/authService.js";

export async function register(req: Request, res: Response): Promise<void> {
  const token = await registerUser(req.body);
  res.status(201).json({ token });
}

export async function login(req: Request, res: Response): Promise<void> {
  const token = await loginUser(req.body.email, req.body.password);
  res.json({ token });
}
