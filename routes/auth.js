const express = require('express');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const router = express.Router();

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'supersecret', {
    expiresIn: '30d',
  });
};

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    console.log(`Register attempt: ${email}`);
    let user = await User.findOne({ email });

    if (user) {
      console.log(`Register failed: ${email} already exists`);
      return res.status(400).json({ message: 'User already exists' });
    }

    user = await User.create({ name, email, password });
    console.log(`Register success: ${email}`);
    
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      plan: user.plan,
      token: generateToken(user._id, user.role),
    });
  } catch (err) {
    console.error(`Register error: ${err.message}`);
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`Login attempt: ${email}`);
    const user = await User.findOne({ email });

    if (user) {
      const match = await user.matchPassword(password);
      if (match) {
        console.log(`Login success: ${email}`);
        res.json({
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          plan: user.plan || 'Free',
          token: generateToken(user._id, user.role),
        });
      } else {
        console.log(`Login failed: Invalid password for ${email}`);
        res.status(401).json({ message: 'Invalid email or password' });
      }
    } else {
      console.log(`Login failed: ${email} not found`);
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (err) {
    console.error(`Login error: ${err.message}`);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
