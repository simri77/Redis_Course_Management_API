import { Router } from "express";
import { pool } from "./db.js";
import { redisClient } from "./redis.js";

export const coursesRouter = Router();

const CACHE_TTL_SECONDS = 60;

interface Course {
  id: number;
  title: string;
  department: string;
  description: string;
}

// CREATE COURSE
coursesRouter.post("/", async (req, res) => {
  try {
    const { title, department, description } = req.body;

    if (
      typeof title !== "string" || !title.trim() ||
      typeof department !== "string" || !department.trim() ||
      typeof description !== "string" || !description.trim()
    ) {
      return res.status(400).json({
        message: "Title, department, and description are required",
      });
    }

    const result = await pool.query(
      `INSERT INTO courses (title, department, description)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [title.trim(), department.trim(), description.trim()]
    );

    await redisClient.del("courses:all");

    return res.status(201).json({
      message: "Course created successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("[courses] Create error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET ALL COURSES
coursesRouter.get("/", async (_req, res) => {
  try {
    const cacheKey = "courses:all";

    const cachedCourses = await redisClient.get(cacheKey);

    if (cachedCourses) {
      res.setHeader("X-Cache", "HIT");
      return res.json(JSON.parse(cachedCourses));
    }

    const result = await pool.query(
      "SELECT * FROM courses ORDER BY id"
    );

    await redisClient.set(
      cacheKey,
      JSON.stringify(result.rows),
      { EX: CACHE_TTL_SECONDS }
    );

    res.setHeader("X-Cache", "MISS");
    return res.json(result.rows);
  } catch (error) {
    console.error("[courses] List error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// GET ONE COURSE
coursesRouter.get("/:id", async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    const cacheKey = `course:${courseId}`;

    const cachedCourse = await redisClient.get(cacheKey);

    if (cachedCourse) {
      res.setHeader("X-Cache", "HIT");
      return res.json(JSON.parse(cachedCourse));
    }

    const result = await pool.query(
      "SELECT * FROM courses WHERE id = $1",
      [courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    const course: Course = result.rows[0];

    await redisClient.set(
      cacheKey,
      JSON.stringify(course),
      { EX: CACHE_TTL_SECONDS }
    );

    res.setHeader("X-Cache", "MISS");
    return res.json(course);
  } catch (error) {
    console.error("[courses] Get error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// UPDATE COURSE
coursesRouter.put("/:id", async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const { title, department, description } = req.body;

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    if (
      typeof title !== "string" || !title.trim() ||
      typeof department !== "string" || !department.trim() ||
      typeof description !== "string" || !description.trim()
    ) {
      return res.status(400).json({
        message: "Title, department, and description are required",
      });
    }

    const result = await pool.query(
      `UPDATE courses
       SET title = $1, department = $2, description = $3
       WHERE id = $4
       RETURNING *`,
      [title.trim(), department.trim(), description.trim(), courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    await redisClient.del(`course:${courseId}`);
    await redisClient.del("courses:all");

    return res.json({
      message: "Course updated successfully",
      course: result.rows[0],
    });
  } catch (error) {
    console.error("[courses] Update error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// DELETE COURSE
coursesRouter.delete("/:id", async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({ message: "Invalid course ID" });
    }

    const result = await pool.query(
      "DELETE FROM courses WHERE id = $1 RETURNING id",
      [courseId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Course not found" });
    }

    await redisClient.del(`course:${courseId}`);
    await redisClient.del("courses:all");

    return res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.error("[courses] Delete error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});
