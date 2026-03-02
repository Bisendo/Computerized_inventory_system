const express = require('express');
const router = express.Router();
const { validateToken } = require('../middlewares/authMiddlewares');
const shopkeeperController = require('../Controllers/shopkeeperController');

// Auth middleware
router.use(validateToken);

// Role check middleware
const roleMiddleware = (role) => (req, res, next) => {
  if (req.user.role !== role) return res.status(403).json({ error: 'Access denied' });
  next();
};
router.use(roleMiddleware('owner'));

// Routes
router.post('/register-shopkeeper', shopkeeperController.createShopkeeper);
router.get('/', shopkeeperController.getShopkeepers);
router.get('/:id', shopkeeperController.getShopkeeper);
router.put('/:id', shopkeeperController.updateShopkeeper);
router.delete('/:id', shopkeeperController.deleteShopkeeper);
router.post('/reset-password', shopkeeperController.resetShopkeeperPassword);

module.exports = router;
