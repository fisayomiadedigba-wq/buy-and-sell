const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { sendEmail } = require('../config/email');

exports.createSubscription = async (req, res) => {
  try {
    const { paymentReference, paymentMethod, transactionDetails } = req.body;

    // Validation
    if (!paymentReference) {
      return res.status(400).send('Payment reference is required');
    }

    // Check if user is approved seller
    const user = await User.findById(req.params.userId);
    if (user.role !== 'seller') {
      return res.status(400).send('You must be an approved seller to subscribe');
    }

    // Check if user already has active subscription
    if (user.subscriptionExpiry && user.subscriptionExpiry > new Date()) {
      return res.status(400).send('You already have an active subscription');
    }

    const subscription = new Subscription({
      user: req.params.userId,
      paymentReference,
      paymentMethod: paymentMethod || 'manual',
      transactionDetails,
      status: 'completed',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    });

    await subscription.save();

    // Update user with subscription
    user.subscription = subscription._id;
    user.subscriptionExpiry = subscription.endDate;
    user.isSeller = true;
    await user.save();

    // Send subscription activation email
    const htmlContent = `
      <h2>Subscription Activated Successfully!</h2>
      <p>Dear ${user.name},</p>
      <p>Your seller subscription has been activated successfully!</p>
      <p><strong>Subscription Details:</strong></p>
      <ul>
        <li>Amount: ₦10,000</li>
        <li>Start Date: ${subscription.startDate.toLocaleDateString()}</li>
        <li>End Date: ${subscription.endDate.toLocaleDateString()}</li>
        <li>Payment Reference: ${paymentReference}</li>
      </ul>
      <p>You can now start listing products on our marketplace. Your subscription is valid for 30 days.</p>
      <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/user/dashboard" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a></p>
      <p>We'll send you a reminder before your subscription expires.</p>
      <p>Best regards,<br>Marketplace Team</p>
    `;

    await sendEmail(user.email, 'Subscription Activated', htmlContent);

    res.json(subscription);
  } catch (err) {
    console.log('CREATE SUBSCRIPTION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.getSubscription = async (req, res) => {
  try {
    const subscription = await Subscription.findOne({
      user: req.params.userId,
    }).populate('user');

    res.json(subscription);
  } catch (err) {
    console.log('GET SUBSCRIPTION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate('user')
      .sort({ createdAt: -1 });

    res.json(subscriptions);
  } catch (err) {
    console.log('GET ALL SUBSCRIPTIONS FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.checkSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('subscription');
    
    const isActive = user.subscriptionExpiry && user.subscriptionExpiry > new Date();
    const daysRemaining = user.subscriptionExpiry 
      ? Math.ceil((user.subscriptionExpiry - new Date()) / (1000 * 60 * 60 * 24))
      : 0;

    res.json({
      isActive,
      isSeller: user.isSeller,
      subscriptionExpiry: user.subscriptionExpiry,
      daysRemaining,
      subscription: user.subscription,
    });
  } catch (err) {
    console.log('CHECK SUBSCRIPTION STATUS FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};

exports.renewSubscription = async (req, res) => {
  try {
    const { paymentReference, paymentMethod, transactionDetails } = req.body;

    const user = await User.findById(req.params.userId);
    if (!user.isSeller) {
      return res.status(400).send('You must be a seller to renew subscription');
    }

    const subscription = new Subscription({
      user: req.params.userId,
      paymentReference,
      paymentMethod: paymentMethod || 'manual',
      transactionDetails,
      status: 'completed',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    });

    await subscription.save();

    user.subscription = subscription._id;
    user.subscriptionExpiry = subscription.endDate;
    await user.save();

    // Send renewal email
    const htmlContent = `
      <h2>Subscription Renewed Successfully!</h2>
      <p>Dear ${user.name},</p>
      <p>Your seller subscription has been renewed successfully!</p>
      <p><strong>Subscription Details:</strong></p>
      <ul>
        <li>Amount: ₦10,000</li>
        <li>New Start Date: ${subscription.startDate.toLocaleDateString()}</li>
        <li>New End Date: ${subscription.endDate.toLocaleDateString()}</li>
        <li>Payment Reference: ${paymentReference}</li>
      </ul>
      <p>Your subscription is now valid for another 30 days. You can continue selling without interruption.</p>
      <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/user/dashboard" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Go to Dashboard</a></p>
      <p>Best regards,<br>Marketplace Team</p>
    `;

    await sendEmail(user.email, 'Subscription Renewed', htmlContent);

    res.json(subscription);
  } catch (err) {
    console.log('RENEW SUBSCRIPTION FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};
