require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdmin = async () => {
  try {
    if (!process.env.MONGO_URI) {
      console.error('MONGO_URI is missing in .env');
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const adminEmail = 'admin@clientflow.com';
    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      existingUser.role = 'Admin';
      await existingUser.save();
      console.log('Existing user promoted to Admin:', adminEmail);
    } else {
      await User.create({
        name: 'System Admin',
        email: adminEmail,
        password: '/gsd',
        role: 'Admin'
      });
      console.log('New Admin user created:');
      console.log('Email:', adminEmail);
      console.log('Password: adminpassword123');
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Error creating admin:', err.message);
    process.exit(1);
  }
};

createAdmin();
