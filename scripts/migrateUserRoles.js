const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const migrateUserRoles = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.LOCAL_DB, {
      useNewUrlParser: true,
      useCreateIndex: true,
      useUnifiedTopology: true,
      useFindAndModify: true,
    });
    console.log('Database Connected');

    // Update all users without proper role to 'user' using updateOne (bypasses validation)
    const result = await User.updateMany(
      {
        $or: [
          { role: { $exists: false } },
          { role: null },
          { role: '' },
        ],
      },
      {
        $set: {
          role: 'user',
          isSeller: false,
        },
      }
    );

    console.log(`Updated ${result.modifiedCount} users to 'user' role`);

    // Also ensure isSeller is false for all non-seller users
    const sellerUpdate = await User.updateMany(
      {
        role: { $ne: 'seller' },
        isSeller: true,
      },
      {
        $set: {
          isSeller: false,
        },
      }
    );

    console.log(`Updated ${sellerUpdate.modifiedCount} users to isSeller: false`);

    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run the migration
migrateUserRoles();
