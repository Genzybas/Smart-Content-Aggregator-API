import { Request, Response } from "express";
import User from "../models/User";
import { z } from "zod";

const createUserSchema = z.object({
  username: z.string().min(1),
  interests: z.array(z.string()).optional()
});

export const createUser = async (req: Request, res: Response) => {
  try {
    const parsed = createUserSchema.parse(req.body);
    const user = new User({
      username: parsed.username,
      interests: parsed.interests ?? []
    });
    await user.save();
    return res.status(201).json(user);
  } catch (err: any) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "Username already exists" });
    }
    if (err?.issues) return res.status(400).json({ error: "Invalid payload", details: err.issues });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};
