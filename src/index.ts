import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import cors from "cors";
import { connectDB } from "./config/db";
import articleRouter from "./routes/articleRoutes";
import userRouter from "./routes/userRoutes";
import interactionRouter from "./routes/interactionRoutes";
import recommendationRouter from "./routes/recommendationRoutes";

dotenv.config();

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => res.json({ status: "ok", service: "Smart Content Aggregator API" }));

app.use("/articles", articleRouter);
app.use("/users", userRouter);
app.use("/interactions", interactionRouter);
app.use("/recommendations", recommendationRouter);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });