const expressJwt = require('express-jwt');
const User = require('../models/User');

exports.requireSignin = expressJwt({
  secret: process.env.JWT_SECRET,
  algorithms: ['HS256'],
});

exports.requireSeller = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.isSeller) {
      return res.status(403).send('You must be a seller to perform this action');
    }
    
    if (!user.subscriptionExpiry || user.subscriptionExpiry < new Date()) {
      return res.status(403).send('Your subscription has expired. Please renew to continue');
    }
    
    next();
  } catch (err) {
    console.log('SELLER CHECK FAILED', err);
    return res.status(400).send('Error. Try again');
  }
};
