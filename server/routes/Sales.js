const express = require('express');
const router = express.Router();
const { Sale, Products, Users } = require('../models');
const { Op } = require('sequelize');
const { validateToken, requireUserType } = require('../middlewares/authMiddlewares');

// ================= CREATE SALE =================
// Only shopkeepers can create a sale
router.post('/', validateToken, requireUserType('shopkeeper'), async (req, res) => {
  try {
    const { productId, quantity, salePrice, productName } = req.body;
    const shopkeeperId = req.user.id;

    if (!productId || !quantity || !salePrice) {
      return res.status(400).json({
        message: 'Missing required fields: productId, quantity, salePrice'
      });
    }

    const product = await Products.findByPk(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (product.stockQuantity < quantity) {
      return res.status(400).json({ message: `Insufficient stock. Available: ${product.stockQuantity}` });
    }

    const businessOwner = await Users.findByPk(product.userId);
    if (!businessOwner) return res.status(404).json({ message: 'Business owner not found' });

    const totalAmount = salePrice * quantity;

    const sale = await Sale.create({
      productId,
      quantity,
      unitPrice: salePrice,
      totalAmount,
      shopkeeperId,
      businessOwnerId: businessOwner.id,
      productName: productName || product.description,
      productCategory: product.category
    });

    await product.update({ stockQuantity: product.stockQuantity - quantity });

    res.status(201).json({ success: true, message: 'Sale completed successfully', sale });

  } catch (error) {
    console.error('Error creating sale:', error);
    res.status(500).json({ message: 'Error processing sale', error: error.message });
  }
});

// ================= GET SALES FOR SHOPKEEPER =================
router.get('/shopkeeper', validateToken, requireUserType('shopkeeper'), async (req, res) => {
  try {
    const shopkeeperId = req.user.id;

    const sales = await Sale.findAll({
      where: { shopkeeperId },
      include: [
        {
          model: Products,
          as: 'product', // 🔥 MUST MATCH Sale.belongsTo
          attributes: ['id', 'description', 'category']
        }
      ],
      order: [['saleDate', 'DESC']]
    });

    res.json({ success: true, sales });
  } catch (error) {
    console.error('Error fetching shopkeeper sales:', error);
    res.status(500).json({ message: 'Error fetching sales', error: error.message });
  }
});


// ================= GET SALES FOR BUSINESS OWNER =================
router.get('/business-owner', validateToken, requireUserType('businessowner', 'admin'), async (req, res) => {
  try {
    const businessOwnerId = req.user.id;

    const sales = await Sale.findAll({
      where: { businessOwnerId },
      include: [
        { model: Products, attributes: ['id', 'description', 'category'] },
        { model: Users, as: 'Shopkeeper', attributes: ['id', 'firstName', 'lastName', 'email', 'role'] }
      ],
      order: [['saleDate', 'DESC']]
    });

    const totalSales = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const totalItemsSold = sales.reduce((sum, s) => sum + s.quantity, 0);

    res.json({ success: true, sales, stats: { totalSales, totalItemsSold, totalTransactions: sales.length } });

  } catch (error) {
    console.error('Error fetching business owner sales:', error);
    res.status(500).json({ message: 'Error fetching sales', error: error.message });
  }
});

// ================= GET SALE STATISTICS =================
router.get('/stats', validateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.userType; // note: mapped from validateToken

    let whereCondition = {};
    if (role === 'shopkeeper') whereCondition.shopkeeperId = userId;
    else if (role === 'businessowner') whereCondition.businessOwnerId = userId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const todaySales = await Sale.findAll({ where: { ...whereCondition, saleDate: { [Op.gte]: today } } });
    const yesterdaySales = await Sale.findAll({ where: { ...whereCondition, saleDate: { [Op.gte]: yesterday, [Op.lt]: today } } });
    const weekSales = await Sale.findAll({ where: { ...whereCondition, saleDate: { [Op.gte]: startOfWeek } } });

    const calculateTotal = (sales) => sales.reduce((sum, s) => sum + s.totalAmount, 0);

    const totalSalesAll = await Sale.findAll({ where: whereCondition });
    const totalTransactionsAll = await Sale.count({ where: whereCondition });

    res.json({
      success: true,
      stats: {
        today: { amount: calculateTotal(todaySales), transactions: todaySales.length },
        yesterday: { amount: calculateTotal(yesterdaySales), transactions: yesterdaySales.length },
        week: { amount: calculateTotal(weekSales), transactions: weekSales.length },
        total: { amount: calculateTotal(totalSalesAll), transactions: totalTransactionsAll }
      }
    });

  } catch (error) {
    console.error('Error fetching sale stats:', error);
    res.status(500).json({ message: 'Error fetching sale statistics', error: error.message });
  }
});

module.exports = router;
