const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

// Load environment variables
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/apex_management')
.then(async () => {
  console.log('Connected to MongoDB');
  
  // Check if manager already exists
  const existingManager = await User.findOne({ email: 'manager@apex.com' });
  if (existingManager) {
    console.log('Manager already exists!');
    console.log('Email: manager@apex.com');
    console.log('If you forgot the password, you can reset it or create a new manager.');
    process.exit(0);
  }
  
  // Create manager user
  const manager = await User.create({
    name: 'Manager',
    email: 'manager@apex.com',
    password: 'admin123', // Will be hashed automatically by the model
    role: 'manager',
    employeeId: 'MGR001'
  });
  
  console.log('\n✅ Manager created successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Login Credentials:');
  console.log('Email: manager@apex.com');
  console.log('Password: admin123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n⚠️  IMPORTANT: Change the password after first login!');
  console.log('\nYou can now login to the application.');
  
  process.exit(0);
})
.catch(err => {
  console.error('❌ Error:', err.message);
  console.error('\nMake sure:');
  console.error('1. MongoDB is running (or Atlas connection is correct)');
  console.error('2. .env file exists with MONGODB_URI');
  console.error('3. You have internet connection (for Atlas)');
  process.exit(1);
});

