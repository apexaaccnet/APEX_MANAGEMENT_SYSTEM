const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Company = require('../models/Company');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const VaultFile = require('../models/VaultFile');
const WorkProgress = require('../models/WorkProgress');

// Load environment variables
dotenv.config();

const clearAllData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/apex_management');
    console.log('MongoDB Connected');

    // Find manager user(s)
    const managers = await User.find({ role: 'manager' });
    const managerIds = managers.map(m => m._id);
    
    console.log(`Found ${managers.length} manager(s) to preserve:`);
    managers.forEach(manager => {
      console.log(`  - ${manager.name} (${manager.email})`);
    });

    if (managers.length === 0) {
      console.log('⚠️  WARNING: No manager found! All data will be deleted including users.');
      console.log('   Proceeding with full cleanup...');
    } else {
      console.log('\n🔄 Starting data cleanup (preserving managers)...\n');
    }

    // Delete all companies
    const companiesDeleted = await Company.deleteMany({});
    console.log(`✅ Deleted ${companiesDeleted.deletedCount} companies`);

    // Delete all tasks
    const tasksDeleted = await Task.deleteMany({});
    console.log(`✅ Deleted ${tasksDeleted.deletedCount} tasks`);

    // Delete all attendance records
    const attendanceDeleted = await Attendance.deleteMany({});
    console.log(`✅ Deleted ${attendanceDeleted.deletedCount} attendance records`);

    // Delete all vault files
    const vaultFilesDeleted = await VaultFile.deleteMany({});
    console.log(`✅ Deleted ${vaultFilesDeleted.deletedCount} vault files`);

    // Delete all work progress records
    const workProgressDeleted = await WorkProgress.deleteMany({});
    console.log(`✅ Deleted ${workProgressDeleted.deletedCount} work progress records`);

    // Delete all users except managers
    let usersDeleted;
    if (managerIds.length > 0) {
      usersDeleted = await User.deleteMany({ 
        _id: { $nin: managerIds } 
      });
      console.log(`✅ Deleted ${usersDeleted.deletedCount} users (kept ${managers.length} manager(s))`);
    } else {
      usersDeleted = await User.deleteMany({});
      console.log(`✅ Deleted ${usersDeleted.deletedCount} users (no managers found)`);
    }

    console.log('\n✨ Data cleanup completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - Companies: ${companiesDeleted.deletedCount} deleted`);
    console.log(`   - Tasks: ${tasksDeleted.deletedCount} deleted`);
    console.log(`   - Attendance: ${attendanceDeleted.deletedCount} deleted`);
    console.log(`   - Vault Files: ${vaultFilesDeleted.deletedCount} deleted`);
    console.log(`   - Work Progress: ${workProgressDeleted.deletedCount} deleted`);
    if (managers.length > 0) {
      console.log(`   - Users: ${usersDeleted.deletedCount} deleted, ${managers.length} manager(s) preserved`);
    } else {
      console.log(`   - Users: ${usersDeleted.deletedCount} deleted (no managers found)`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
};

// Run the script
clearAllData();

