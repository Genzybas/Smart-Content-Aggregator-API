import { Request, Response } from "express";
import Interaction from "../models/Interaction";
import User from "../models/User";
import Article from "../models/Article";
import { z } from "zod";
import mongoose from "mongoose";

const createInteractionSchema = z.object({
  userId: z.string().min(1),
  articleId: z.string().min(1),
  interactionType: z.string().min(1)
});

export const createInteraction = async (req: Request, res: Response) => {
  try {
    const parsed = createInteractionSchema.parse(req.body);

    if (!mongoose.isValidObjectId(parsed.userId) || !mongoose.isValidObjectId(parsed.articleId)) {
      return res.status(400).json({ error: "Invalid userId or articleId" });
    }

    const [user, article] = await Promise.all([
      User.findById(parsed.userId),
      Article.findById(parsed.articleId)
    ]);
    if (!user || !article) return res.status(404).json({ error: "User or Article not found" });

    const interaction = new Interaction({
      userId: parsed.userId,
      articleId: parsed.articleId,
      interactionType: parsed.interactionType
    });

    await interaction.save();
    return res.status(201).json(interaction);
  } catch (err: any) {
    if (err?.issues) return res.status(400).json({ error: "Invalid payload", details: err.issues });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};
