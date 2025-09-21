import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./src/models/User";
import Article from "./src/models/Article";
import Interaction from "./src/models/Interaction";
import { connectDB } from "./src/config/db";

dotenv.config();

const seed = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([User.deleteMany({}), Article.deleteMany({}), Interaction.deleteMany({})]);

  // Create users
  const users = await User.insertMany([
    { username: "alice", interests: ["tech", "web3"] },
    { username: "bob", interests: ["sports", "health"] },
    { username: "carol", interests: ["finance", "tech"] }
  ]);

  // Create articles
  const articles = await Article.insertMany([
    { title: "Intro to Web3", content: "Web3 is the future of the internet...", author: "Jane Doe", tags: ["web3", "blockchain"], summary: "An intro to Web3" },
    { title: "Latest Football News", content: "The big game ended with...", author: "John Smith", tags: ["sports"], summary: "Sports update" },
    { title: "Health Tips 2025", content: "Eat well, sleep well...", author: "Dr. Wellness", tags: ["health"], summary: "Health tips" },
    { title: "Stock Market Update", content: "Today the market showed...", author: "Finance Guru", tags: ["finance"], summary: "Market trends" },
    { title: "AI in Tech", content: "AI is changing the world...", author: "Tech Writer", tags: ["tech", "ai"], summary: "AI developments" }
  ]);

  // Create interactions
  await Interaction.insertMany([
    { userId: users[0]._id, articleId: articles[0]._id, interactionType: "view" },
    { userId: users[0]._id, articleId: articles[4]._id, interactionType: "like" },
    { userId: users[1]._id, articleId: articles[1]._id, interactionType: "view" },
    { userId: users[1]._id, articleId: articles[2]._id, interactionType: "like" },
    { userId: users[2]._id, articleId: articles[3]._id, interactionType: "view" }
  ]);

  console.log("Database seeded!");
  mongoose.connection.close();
};

seed().catch((err) => {
  console.error("Seeding failed:", err);
  mongoose.connection.close();
});
