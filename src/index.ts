import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectRedis } from "./redis.js";
import { connectDatabase } from "./db.js";
import { coursesRouter } from "./courses.js";
import { rateLimiter } from "./rateLimiter.js";

const PORT = Number(process.env.PORT) || 4005;
const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/courses", rateLimiter, coursesRouter);

await connectRedis();
await connectDatabase();

app.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
});
