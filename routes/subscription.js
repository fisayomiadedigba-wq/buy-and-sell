const express = require('express');
const router = express.Router();

const {
  createSubscription,
  getSubscription,
  getAllSubscriptions,
  checkSubscriptionStatus,
  renewSubscription,
} = require('../controllers/subscription');

const { requireSignin } = require('../middlewares');

// Routes
router.post('/seller/subscribe/:userId', requireSignin, createSubscription);
router.get('/seller/subscription/:userId', getSubscription);
router.get('/seller/subscription-status/:userId', checkSubscriptionStatus);
router.put('/seller/subscription/renew/:userId', requireSignin, renewSubscription);
router.get('/admin/subscriptions', getAllSubscriptions);

module.exports = router;
