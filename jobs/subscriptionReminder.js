const cron = require('cron');
const User = require('../models/User');
const { sendEmail } = require('../config/email');

// Run every day at 9 AM
const subscriptionReminderJob = new cron.CronJob('0 9 * * *', async () => {
  console.log('Running subscription expiry reminder job...');
  
  try {
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
    const oneDayFromNow = new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000);

    // Find users whose subscription expires in 3 days or 1 day
    const usersWithExpiringSubscriptions = await User.find({
      isSeller: true,
      subscriptionExpiry: {
        $gte: now,
        $lte: threeDaysFromNow,
      },
    }).populate('subscription');

    for (const user of usersWithExpiringSubscriptions) {
      const daysRemaining = Math.ceil(
        (user.subscriptionExpiry - now) / (1000 * 60 * 60 * 24)
      );

      let urgency = '';
      if (daysRemaining <= 1) {
        urgency = 'URGENT: Your subscription expires tomorrow!';
      } else if (daysRemaining <= 3) {
        urgency = 'Your subscription expires in 3 days';
      }

      const htmlContent = `
        <h2>${urgency}</h2>
        <p>Dear ${user.name},</p>
        <p>This is a reminder that your seller subscription will expire in <strong>${daysRemaining} day(s)</strong>.</p>
        <p><strong>Expiry Date:</strong> ${user.subscriptionExpiry.toLocaleDateString()}</p>
        <p>To continue selling on our marketplace without interruption, please renew your subscription before it expires.</p>
        <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/seller/subscribe" style="background-color: #ff9800; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Renew Now (₦10,000)</a></p>
        <p>If you don't renew, you will not be able to manage your products after the expiry date.</p>
        <p>Best regards,<br>Marketplace Team</p>
      `;

      await sendEmail(user.email, `Subscription Expiry Reminder - ${daysRemaining} Days Left`, htmlContent);
      console.log(`Sent reminder email to ${user.email}`);
    }

    // Also check for expired subscriptions and deactivate sellers
    const expiredUsers = await User.find({
      isSeller: true,
      subscriptionExpiry: { $lt: now },
    });

    for (const user of expiredUsers) {
      user.isSeller = false;
      await user.save();
      console.log(`Deactivated seller: ${user.email}`);

      // Send expiry notification
      const htmlContent = `
        <h2>Your Subscription Has Expired</h2>
        <p>Dear ${user.name},</p>
        <p>Your seller subscription expired on ${user.subscriptionExpiry.toLocaleDateString()}.</p>
        <p>Your seller privileges have been deactivated. You can no longer manage your products.</p>
        <p>To continue selling, please renew your subscription at any time.</p>
        <p><a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/seller/subscribe" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Renew Subscription</a></p>
        <p>Best regards,<br>Marketplace Team</p>
      `;

      await sendEmail(user.email, 'Subscription Expired', htmlContent);
    }

    console.log('Subscription reminder job completed');
  } catch (error) {
    console.error('Error in subscription reminder job:', error);
  }
});

module.exports = subscriptionReminderJob;
