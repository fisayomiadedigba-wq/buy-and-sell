const express = require('express');
const router = express.Router();

const {
  submitApplication,
  getApplication,
  getAllApplications,
  approveApplication,
  rejectApplication,
} = require('../controllers/sellerApplication');

const { requireSignin } = require('../middlewares');

// Routes
router.post('/seller/apply/:userId', requireSignin, submitApplication);
router.get('/seller/application/:userId', getApplication);
router.get('/admin/seller-applications', getAllApplications);
router.put('/admin/seller-application/approve/:applicationId', approveApplication);
router.put('/admin/seller-application/reject/:applicationId', rejectApplication);

module.exports = router;
