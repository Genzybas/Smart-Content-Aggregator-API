import { Request, Response } from "express";
import User from "../models/User";
import Article from "../models/Article";
import Interaction from "../models/Interaction";
import mongoose from "mongoose";

/**
 * Recommendation logic:
 * 1. Get user's interests.
 * 2. Get articles user has already interacted with.
 * 3. Find unseen articles matching user's interests (ordered by createdAt desc).
 * 4. If not enough, fill with globally popular articles (by interaction count), excluding seen ones.
 */

export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const userId = req.params.userId;
    if (!mongoose.isValidObjectId(userId)) return res.status(400).json({ error: "Invalid userId" });

    const limit = Math.min(Number(req.query.limit ?? 10), 50);
    const user = await User.findById(userId).lean();
    if (!user) return res.status(404).json({ error: "User not found" });

    // articles user has already interacted with
    const seenInteractions = await Interaction.find({ userId: userId }).select("articleId -_id").lean();
    const seenArticleIds = seenInteractions.map((i) => i.articleId.toString());

    // 1) Unseen articles that match user interests
    const interestMatches = user.interests && user.interests.length > 0
      ? await Article.find({
          _id: { $nin: seenArticleIds },
          tags: { $in: user.interests }
        })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean()
      : [];

    let recommendations = interestMatches.slice(0, limit);

    if (recommendations.length < limit) {
      // 2) Fill with globally popular articles (aggregate interactions)
      const needed = limit - recommendations.length;

      const popularAggregation = await Interaction.aggregate([
        { $group: { _id: "$articleId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 100 } // small cap
      ]);

      const popularIdsOrdered = popularAggregation.map((p) => p._id.toString()).filter((id) => !seenArticleIds.includes(id));

      // fetch article docs for the popular ones (preserve order)
      const popularArticles = await Article.find({ _id: { $in: popularIdsOrdered } })
        .lean();

      // preserve order as in popularIdsOrdered
      const popularMap = new Map(popularArticles.map((a) => [a._id.toString(), a]));
      const orderedPopular = popularIdsOrdered.map((id) => popularMap.get(id)).filter(Boolean) as any[];

      // add to recommendations while avoiding duplicates
      for (const art of orderedPopular) {
        if (recommendations.length >= limit) break;
        if (!recommendations.find((r) => r._id.toString() === art._id.toString())) {
          recommendations.push(art);
        }
      }

      // If still not filled (e.g. low interactions), fill with newest unseen articles
      if (recommendations.length < limit) {
        const remaining = limit - recommendations.length;
        const newestUnseen = await Article.find({ _id: { $nin: seenArticleIds.concat(recommendations.map(r => r._id.toString())) } })
          .sort({ createdAt: -1 })
          .limit(remaining)
          .lean();
        recommendations.push(...newestUnseen);
      }
    }

    return res.json({ userId, recommendations });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
};
