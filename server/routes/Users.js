const express = require("express");
const router = express.Router();
const { Users } = require("../models");
const bcrypt = require("bcrypt");
const { sign } = require("jsonwebtoken");
const { validateToken } = require("../middlewares/authMiddlewares");


// ================= OWNER REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { firstName, lastName, email, phoneNumber, password } = req.body;

    if (!firstName || !lastName || !email || !phoneNumber || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const exists = await Users.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = await Users.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      password: hash,
      role: "owner",
    });

    res.status(201).json({
      message: "Owner account created",
      user: user.toJSON(),
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});


// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await Users.findOne({ where: { email } });
    if (!user) return res.status(400).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Invalid credentials" });

    const token = sign(
      { id: user.id, role: user.role, ownerId: user.ownerId },
      process.env.JWT_SECRET || "importantsecret",
      { expiresIn: "1d" }
    );

    res.json({ message: "Login successful", token, user: user.toJSON() });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});


// ================= OWNER CREATES SHOPKEEPER =================
router.post("/create-shopkeeper", validateToken, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ error: "Only owners allowed" });

    const { firstName, lastName, email, phoneNumber, password } = req.body;

    const exists = await Users.findOne({ where: { email } });
    if (exists) return res.status(400).json({ error: "Email already exists" });

    const hash = await bcrypt.hash(password, 10);

    const shopkeeper = await Users.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      password: hash,
      role: "shopkeeper",
      ownerId: req.user.id,
    });

    res.status(201).json({
      message: "Shopkeeper created",
      shopkeeper: shopkeeper.toJSON(),
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Creation failed" });
  }
});


// ================= AUTH CHECK =================
router.get("/auth", validateToken, (req, res) => {
  res.json({ message: "Authenticated", user: req.user });
});


// ================= GET SHOPKEEPERS =================
router.get("/shopkeepers", validateToken, async (req, res) => {
  try {
    if (req.user.role !== "owner")
      return res.status(403).json({ error: "Only owners allowed" });

    const shopkeepers = await Users.findAll({
      where: { ownerId: req.user.id, role: "shopkeeper" },
      attributes: { exclude: ["password"] },
    });

    res.json(shopkeepers);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Fetch failed" });
  }
});

module.exports = router;
