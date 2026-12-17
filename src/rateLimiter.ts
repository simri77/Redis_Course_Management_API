
import { Request, Response, NextFunction } from "express";
import { redisClient } from "./redis.js";

const WINDOW_SECONDS = 60;
const MAX_REQUESTS = 5;

export async function rateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const clientIp = req.ip || "unknown";
    const key = `rate-limit:${clientIp}`;

    const requests = await redisClient.incr(key);

    if (requests === 1) {
      await redisClient.expire(key, WINDOW_SECONDS);
    }

    res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
    res.setHeader(
      "X-RateLimit-Remaining",
      Math.max(0, MAX_REQUESTS - requests)
    );

    if (requests > MAX_REQUESTS) {
      return res.status(429).json({
        message: "Too many requests. Try again later.",
      });
    }

    next();
  } catch (error) {
    console.error("[rate-limit] Error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
}
