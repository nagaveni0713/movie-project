const express = require("express");
const User = require("../models/User");
const { requireAuth, redirectIfAuthenticated } = require("../middleware/auth");

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

router.post("/register", redirectIfAuthenticated, asyncHandler(async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required." });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match." });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({ message: "An account with that email already exists." });
  }

  const user = await User.create({ name, email, password });
  req.session.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email
  };

  return res.status(201).json({
    message: "Account created successfully.",
    user: req.session.user
  });
}));

router.post("/login", redirectIfAuthenticated, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  req.session.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email
  };

  return res.json({
    message: "Logged in successfully.",
    user: req.session.user
  });
}));

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully." });
  });
});

module.exports = router;

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
