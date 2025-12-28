const fs = require('fs');
const path = require('path');
require('dotenv').config();

console.log('Checking .env file...\n');

const envPath = path.join(__dirname, '.env');

// Check if .env exists
if (!fs.existsSync(envPath)) {
  console.log('❌ .env file does not exist!');
  console.log('Creating .env file with template...\n');
  
  const template = `PORT=5000
MONGODB_URI=mongodb+srv://apexaaccnet_db_user:YOUR_PASSWORD@apex.nijskhc.mongodb.net/apex_management?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
`;
  
  fs.writeFileSync(envPath, template);
  console.log('✅ .env file created!');
  console.log('⚠️  Please update MONGODB_URI with your actual password!\n');
  process.exit(0);
}

// Read .env file
const envContent = fs.readFileSync(envPath, 'utf8');
const lines = envContent.split('\n');

console.log('Current .env file contents:');
console.log('─'.repeat(50));
lines.forEach((line, index) => {
  if (line.trim() && !line.trim().startsWith('#')) {
    // Hide password in output
    const safeLine = line.replace(/(MONGODB_URI=.*:)([^@]+)(@.*)/, (match, p1, p2, p3) => {
      return p1 + '***HIDDEN***' + p3;
    });
    console.log(`${index + 1}: ${safeLine}`);
  }
});
console.log('─'.repeat(50));
console.log('');

// Check MONGODB_URI
const mongodbUri = process.env.MONGODB_URI;

if (!mongodbUri) {
  console.log('❌ MONGODB_URI is not set in .env file!');
  process.exit(1);
}

console.log('Checking MONGODB_URI format...\n');

// Check for common issues
const issues = [];

if (mongodbUri.includes('"') || mongodbUri.includes("'")) {
  issues.push('❌ Connection string has quotes - remove them!');
}

if (mongodbUri.includes('<') || mongodbUri.includes('>')) {
  issues.push('❌ Connection string has placeholder brackets (<db_password>) - replace with actual password!');
}

if (!mongodbUri.startsWith('mongodb://') && !mongodbUri.startsWith('mongodb+srv://')) {
  issues.push('❌ Connection string must start with "mongodb://" or "mongodb+srv://"');
}

if (mongodbUri.includes(':27017') || mongodbUri.match(/:\d{4,5}/)) {
  issues.push('❌ Connection string has port number - remove it (mongodb+srv:// does not use ports)');
}

if (!mongodbUri.includes('/apex_management')) {
  issues.push('⚠️  Connection string missing database name "/apex_management"');
}

if (mongodbUri.includes('YOUR_PASSWORD') || mongodbUri.includes('YOUR_ACTUAL_PASSWORD')) {
  issues.push('❌ Connection string has placeholder password - replace with actual password!');
}

if (issues.length > 0) {
  console.log('Issues found:');
  issues.forEach(issue => console.log(`  ${issue}`));
  console.log('');
  console.log('Expected format:');
  console.log('MONGODB_URI=mongodb+srv://apexaaccnet_db_user:YOUR_PASSWORD@apex.nijskhc.mongodb.net/apex_management?retryWrites=true&w=majority');
  console.log('');
  process.exit(1);
} else {
  console.log('✅ MONGODB_URI format looks correct!');
  console.log('✅ Connection string starts with mongodb+srv://');
  console.log('✅ Database name is included');
  console.log('');
  console.log('If you still get connection errors, check:');
  console.log('  1. Password is correct in MongoDB Atlas');
  console.log('  2. Special characters in password are URL-encoded');
  console.log('  3. Your IP is whitelisted in MongoDB Atlas');
}

