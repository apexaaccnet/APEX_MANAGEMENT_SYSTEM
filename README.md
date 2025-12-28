# Apex Accounting & Consultancy Services - Management System

A comprehensive company management system built for Apex Accounting & Consultancy Services with role-based access control for Employees, Admins, and Managers.

## Features

### Employee Features
- Daily attendance check-in/check-out
- View and manage assigned tasks
- Access common vault with credentials
- View attendance history

### Admin Features
- Track monthly company services
- CRUD operations on companies and services
- Assign daily tasks to employees
- View all employee attendance records
- Access common vault
- Monitor service completion status

### Manager Features
- Update company and service information with payment details
- Create users and manage access rights
- View payment status and billing information
- Access common vault
- Full system administration

## Tech Stack

### Backend
- Node.js with Express.js
- MongoDB with Mongoose
- JWT Authentication
- Multer for file uploads
- Bcrypt for password hashing

### Frontend
- React 18
- React Router for navigation
- Axios for API calls
- React Icons
- React Toastify for notifications
- Modern CSS with custom design system

## Services Supported

The system supports the following services:
- GST FILING
- TDS COMPLIANCE
- IT FILLING
- DATA ENTRY (Tally, Zoho, etc.)
- ESI PF COMPLIANCE
- GST NOTICE
- IT SCRUTINY
- MCA SERVICES
- INTERNAL AUDIT

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/apex_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

4. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the frontend directory (optional, defaults to localhost:5000):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Deployment

### Backend Deployment (Railway)

1. Create a Railway account at [railway.app](https://railway.app)
2. Create a new project
3. Add MongoDB service (or use MongoDB Atlas)
4. Connect your GitHub repository
5. Add environment variables in Railway dashboard:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string
   - `JWT_EXPIRE` - Token expiration (e.g., 7d)
   - `NODE_ENV` - production
   - `PORT` - Railway will provide this automatically
6. Deploy

### Frontend Deployment (Netlify)

1. Create a Netlify account at [netlify.com](https://netlify.com)
2. Connect your GitHub repository
3. Set build settings:
   - Build command: `npm run build`
   - Publish directory: `build`
4. Add environment variable:
   - `REACT_APP_API_URL` - Your Railway backend URL (e.g., `https://your-app.railway.app/api`)
5. Deploy

### MongoDB Setup (MongoDB Atlas)

1. Create a MongoDB Atlas account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for Railway)
5. Get your connection string and use it as `MONGODB_URI`

## Initial Setup

After deployment, you'll need to create the first Manager user. You can do this by:

1. Using MongoDB Compass or MongoDB Atlas to directly insert a user document, or
2. Creating a seed script to create the first manager user

Example seed script (create `backend/scripts/seed.js`):

```javascript
const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    const manager = await User.create({
      name: 'Manager Name',
      email: 'manager@apex.com',
      password: 'your_password_here',
      role: 'manager'
    });
    console.log('Manager created:', manager);
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
```

Run with: `node backend/scripts/seed.js`

## Project Structure

```
apex_online/
├── backend/
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── uploads/         # File uploads directory
│   ├── server.js        # Entry point
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── context/     # React context
│   │   └── App.js
│   └── package.json
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user (Manager only)
- `GET /api/auth/me` - Get current user

### Companies
- `GET /api/companies` - Get all companies
- `GET /api/companies/:id` - Get single company
- `POST /api/companies` - Create company
- `PUT /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company

### Services
- `GET /api/services/company/:companyId` - Get company services
- `POST /api/services/company/:companyId` - Add service
- `PUT /api/services/:companyId/:serviceId` - Update service
- `DELETE /api/services/:companyId/:serviceId` - Delete service
- `GET /api/services/monthly` - Get monthly services due

### Tasks
- `GET /api/tasks` - Get tasks
- `GET /api/tasks/:id` - Get single task
- `POST /api/tasks` - Create task (Admin only)
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Attendance
- `POST /api/attendance/checkin` - Check in (Employee)
- `PUT /api/attendance/checkout` - Check out (Employee)
- `GET /api/attendance/my` - Get my attendance (Employee)
- `GET /api/attendance/all` - Get all attendance (Admin/Manager)

### Vault
- `POST /api/vault/upload` - Upload file
- `GET /api/vault` - Get all files
- `GET /api/vault/:id` - Get file info
- `GET /api/vault/:id/download` - Download file
- `DELETE /api/vault/:id` - Delete file

### Users
- `GET /api/users` - Get all users (Manager only)
- `GET /api/users/employees` - Get employees (Admin)
- `PUT /api/users/:id` - Update user (Manager)
- `PUT /api/users/:id/status` - Toggle user status (Manager)

## Security

- Passwords are hashed using bcrypt
- JWT tokens for authentication
- Role-based access control
- File upload validation
- Input validation using express-validator

## License

This project is proprietary software for Apex Accounting & Consultancy Services.

## Support

For issues or questions, please contact the development team.

