const SellerApplication = require('../models/SellerApplication');
const User = require('../models/User');
const { sendEmail } = require('../config/email');

exports.submitApplication = async (req, res) => {
  try {
    const {
      businessName,
      businessDescription,
      businessAddress,
      businessPhone,
      businessType,
    } = req.body;

    // Validation
    if (!businessName || !businessDescription || !businessAddress || !businessPhone || !businessType) {
      return res.status(400).send('All fields are required');
    }

    // Check if user already has a pending or approved application
    const existingApplication = await SellerApplication.findOne({
      user: req.params.userId,
      status: { $in: ['pending', 'approved'] },
    });

    if (existingApplication) {
      return res.status(400).send('You already have a pending or approved application');
    }

    const application = new SellerApplication({
      user: req.params.userId,
      businessName,
      businessDescription,
      businessAddress,
      businessPhone,
      businessType,
    });

    await application.save();

    // Link application to user
    const user = await User.findById(req.params.userId);
    user.sellerApplication = application._id;
    await user.save();

    res.json(application);
  } catch (err) {
    console.log('SUBMIT APPLICATION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.getApplication = async (req, res) => {
  try {
    const application = await SellerApplication.findOne({
      user: req.params.userId,
    }).populate('user reviewedBy');

    res.json(application);
  } catch (err) {
    console.log('GET APPLICATION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.getAllApplications = async (req, res) => {
  try {
    const applications = await SellerApplication.find()
      .populate('user reviewedBy')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (err) {
    console.log('GET ALL APPLICATIONS FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.approveApplication = async (req, res) => {
  try {
    const { adminRole } = req.body;

    // Validate admin
    if (adminRole !== 'admin') {
      return res.status(400).send('You are not authorized to perform this action');
    }

    const application = await SellerApplication.findById(req.params.applicationId).populate('user');
    application.status = 'approved';
    application.reviewedBy = req.body.adminId;
    application.reviewedAt = new Date();
    await application.save();

    // Update user role to seller (but they still need to pay subscription)
    const user = await User.findById(application.user);
    user.role = 'seller';
    await user.save();

    // Send approval email
    const htmlContent = `
      <h2>Congratulations! Your Seller Application Has Been Approved</h2>
      <p>Dear ${user.name},</p>
      <p>We are pleased to inform you that your seller application for <strong>${application.businessName}</strong> has been approved.</p>
      <p>You can now subscribe to start selling on our marketplace. The subscription fee is ₦10,000 per month.</p>
      <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/seller/subscribe" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Subscribe Now</a></p>
      <p>If you have any questions, please don't hesitate to contact us.</p>
      <p>Best regards,<br>Marketplace Team</p>
    `;

    await sendEmail(user.email, 'Seller Application Approved', htmlContent);

    res.json(application);
  } catch (err) {
    console.log('APPROVE APPLICATION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.rejectApplication = async (req, res) => {
  try {
    const { adminRole, rejectionReason } = req.body;

    // Validate admin
    if (adminRole !== 'admin') {
      return res.status(400).send('You are not authorized to perform this action');
    }

    const application = await SellerApplication.findById(req.params.applicationId).populate('user');
    application.status = 'rejected';
    application.rejectionReason = rejectionReason;
    application.reviewedBy = req.body.adminId;
    application.reviewedAt = new Date();
    await application.save();

    // Send rejection email
    const htmlContent = `
      <h2>Your Seller Application Has Been Rejected</h2>
      <p>Dear ${application.user.name},</p>
      <p>We regret to inform you that your seller application for <strong>${application.businessName}</strong> has been rejected.</p>
      <p><strong>Reason for rejection:</strong> ${rejectionReason || 'Not specified'}</p>
      <p>You may reapply after addressing the issues mentioned above. If you believe this is an error, please contact our support team.</p>
      <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/become-seller" style="background-color: #2196F3; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Apply Again</a></p>
      <p>Best regards,<br>Marketplace Team</p>
    `;

    await sendEmail(application.user.email, 'Seller Application Rejected', htmlContent);

    res.json(application);
  } catch (err) {
    console.log('REJECT APPLICATION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};
