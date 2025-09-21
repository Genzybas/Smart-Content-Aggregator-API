import { Request, Response } from "express";
import Article from "../models/Article";
import { z } from "zod";

const createArticleSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  author: z.string().min(1),
  summary: z.string().nullable().optional(),
  tags: z.array(z.string()).optional()
});

export const createArticle = async (req: Request, res: Response) => {
  try {
    const parsed = createArticleSchema.parse(req.body);
    const article = new Article({
      title: parsed.title,
      content: parsed.content,
      author: parsed.author,
      summary: parsed.summary ?? null,
      tags: parsed.tags ?? []
    });
    await article.save();
    return res.status(201).json(article);
  } catch (err: any) {
    if (err?.issues) {
      return res.status(400).json({ error: "Invalid payload", details: err.issues });
    }
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const getArticles = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit ?? 10), 100);
    const offset = Number(req.query.offset ?? 0);
    const [docs, total] = await Promise.all([
      Article.find().sort({ createdAt: -1 }).skip(offset).limit(limit).lean(),
      Article.countDocuments()
    ]);
    return res.json({ total, offset, limit, results: docs });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};

export const getArticleById = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const article = await Article.findById(id).lean();
    if (!article) return res.status(404).json({ error: "Article not found" });
    return res.json(article);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};
