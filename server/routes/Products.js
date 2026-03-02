const express = require("express");
const router = express.Router();
const { Products, Users } = require("../models");
const { validateToken } = require("../middlewares/authMiddlewares");
const upload = require("../middlewares/upload");
const { Op } = require("sequelize");

// CREATE PRODUCT
router.post("/", validateToken, upload.single("image"), async (req, res) => {
  try {
    if (req.user.userType === "shopkeeper")
      return res.status(403).json({ error: "Shopkeepers cannot create products" });

    const ownerId =
      req.user.userType === "businessowner" || req.user.userType === "owner"
        ? req.user.id
        : req.user.ownerId || req.user.id;

    const { description, category, purchasePrice, salesPrice, stockQuantity } = req.body;

    const product = await Products.create({
      description,
      category,
      purchasePrice,
      salesPrice,
      stockQuantity,
      image: req.file ? req.file.path : null,
      userId: ownerId,
    });

    res.status(201).json({ success: true, message: "Product created", product });
  } catch (err) {
    console.error("Create Product Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET ALL PRODUCTS
router.get("/", validateToken, async (req, res) => {
  try {
    let whereClause = {};
    if (req.user.userType === "businessowner" || req.user.userType === "owner") whereClause.userId = req.user.id;
    else if (req.user.userType === "shopkeeper" || req.user.userType === "storekeeper") whereClause.userId = req.user.ownerId;
    else whereClause.userId = req.user.id;

    const products = await Products.findAll({
      where: whereClause,
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: Users,
          as: "owner", // ✅ match Products.belongsTo alias
          attributes: ["id", "firstName", "lastName", "email", "role"],
        },
      ],
    });

    res.json({ success: true, products });
  } catch (err) {
    console.error("Fetch Products Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET PRODUCTS FOR SHOPKEEPER
router.get("/shopkeeper", validateToken, async (req, res) => {
  try {
    if (req.user.userType !== "shopkeeper")
      return res.status(403).json({ error: "Shopkeepers only" });

    const ownerId = req.user.ownerId;
    const products = await Products.findAll({
      where: { userId: ownerId, stockQuantity: { [Op.gt]: 0 } },
      order: [
        ["category", "ASC"],
        ["description", "ASC"],
      ],
    });

    const owner = await Users.findByPk(ownerId, { attributes: ["id", "firstName", "lastName", "email", "role"] });

    res.json({
      message: "Products for shopkeeper",
      products,
      owner,
      shopkeeper: { id: req.user.id, name: `${req.user.firstName} ${req.user.lastName}`, role: req.user.role },
      stats: {
        totalProducts: products.length,
        totalStockValue: products.reduce((sum, p) => sum + p.purchasePrice * p.stockQuantity, 0),
        lowStockItems: products.filter((p) => p.stockQuantity <= 5).length,
        categories: [...new Set(products.map((p) => p.category))],
      },
    });
  } catch (err) {
    console.error("Shopkeeper Products Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET SINGLE PRODUCT
router.get("/:id", validateToken, async (req, res) => {
  try {
    const whereClause =
      req.user.userType === "shopkeeper" || req.user.userType === "storekeeper"
        ? { id: req.params.id, userId: req.user.ownerId }
        : { id: req.params.id, userId: req.user.id };

    const product = await Products.findOne({
      where: whereClause,
      include: [
        { model: Users, as: "owner", attributes: ["id", "firstName", "lastName", "email", "role"] },
      ],
    });

    if (!product) return res.status(404).json({ error: "Product not found or access denied" });

    res.json({ success: true, product });
  } catch (err) {
    console.error("Get Single Product Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// UPDATE PRODUCT
router.put("/:id", validateToken, upload.single("image"), async (req, res) => {
  try {
    if (req.user.userType === "shopkeeper") return res.status(403).json({ error: "Shopkeepers cannot update products" });

    const whereClause = req.user.userType === "storekeeper" ? { id: req.params.id, userId: req.user.ownerId } : { id: req.params.id, userId: req.user.id };
    const product = await Products.findOne({ where: whereClause });
    if (!product) return res.status(404).json({ error: "Product not found" });

    const { description, category, purchasePrice, salesPrice, stockQuantity } = req.body;
    await product.update({
      description,
      category,
      purchasePrice,
      salesPrice,
      stockQuantity,
      image: req.file ? req.file.path : product.image,
    });

    res.json({ success: true, message: "Product updated", product });
  } catch (err) {
    console.error("Update Product Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE PRODUCT
router.delete("/:id", validateToken, async (req, res) => {
  try {
    if (req.user.userType === "shopkeeper") return res.status(403).json({ error: "Shopkeepers cannot delete products" });

    const whereClause = req.user.userType === "storekeeper" ? { id: req.params.id, userId: req.user.ownerId } : { id: req.params.id, userId: req.user.id };
    const product = await Products.findOne({ where: whereClause });
    if (!product) return res.status(404).json({ error: "Product not found" });

    await product.destroy();
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    console.error("Delete Product Error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
