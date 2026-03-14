import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "../db";
import { signToken } from "../utils/jwt";


export const authRoutes = Router();

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1).optional()
});

authRoutes.post("/register", async (req, res) => {
  const data = RegisterSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  const { email, password, name } = data.data;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: "Email already in use" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash, name } });

  const token = signToken({ userId: user.id });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

authRoutes.post("/login", async (req, res) => {
  const data = LoginSchema.safeParse(req.body);
  if (!data.success) return res.status(400).json({ error: data.error.flatten() });

  const { email, password } = data.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = signToken({ userId: user.id });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
});
