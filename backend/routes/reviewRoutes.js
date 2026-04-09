const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const Review = require("../models/Review");

const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key";

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Not authenticated" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// GET /reviews/:experienceId  — get all reviews for an experience
router.get("/:experienceId", async (req, res) => {
  try {
    const reviews = await Review.find({ experienceId: req.params.experienceId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /reviews  — submit a review (must be logged in)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { experienceId, rating, comment } = req.body;
    if (!experienceId || !rating || !comment)
      return res.status(400).json({ error: "All fields required" });

    const review = await Review.create({
      experienceId,
      userId: req.user.id,
      userName: req.user.name,
      rating,
      comment
    });
    res.json(review);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;