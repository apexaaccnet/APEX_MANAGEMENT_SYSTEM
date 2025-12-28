# Deployment Guide for Apex Management System

This guide will help you deploy your application to:
- **Frontend**: Netlify
- **Backend**: Railway
- **Database**: MongoDB Atlas (already configured)

---

## Prerequisites

1. GitHub account (or GitLab/Bitbucket)
2. Netlify account (free tier available)
3. Railway account (free tier available)
4. MongoDB Atlas account (already set up)

---

## Step 1: Prepare Your Code

### 1.1 Create Environment Files

#### Frontend Environment Variables
Create `frontend/.env.production`:
```env
REACT_APP_API_URL=https://your-railway-app.railway.app/api
```

**Note**: Replace `your-railway-app` with your actual Railway app name (you'll get this after deploying).

#### Backend Environment Variables
Your `backend/.env` should already have:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
NODE_ENV=production
```

---

## Step 2: Deploy Backend to Railway

### 2.1 Prepare Backend for Railway

1. **Ensure your `backend/package.json` has a start script:**
   ```json
   {
     "scripts": {
       "start": "node server.js",
       "dev": "nodemon server.js"
     }
   }
   ```

2. **Create `backend/Procfile`** (if not exists):
   ```
   web: node server.js
   ```

3. **Update `backend/server.js` to use Railway's PORT:**
   ```javascript
   const PORT = process.env.PORT || 5000;
   ```

### 2.2 Deploy to Railway

1. **Go to [Railway.app](https://railway.app)**
   - Sign up/Login with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select the `backend` folder as the root directory

3. **Configure Environment Variables**
   - Go to your project → Variables tab
   - Add these variables:
     ```
     MONGODB_URI=your_mongodb_connection_string
     JWT_SECRET=your_jwt_secret_here
     NODE_ENV=production
     PORT=5000
     ```

4. **Deploy**
   - Railway will automatically detect Node.js
   - It will run `npm install` and `npm start`
   - Wait for deployment to complete

5. **Get Your Backend URL**
   - Go to Settings → Domains
   - Railway provides a default domain like: `your-app-name.railway.app`
   - Copy this URL (e.g., `https://apex-backend.railway.app`)

---

## Step 3: Deploy Frontend to Netlify

### 3.1 Build Frontend Locally (Optional - for testing)

```bash
cd frontend
npm install
npm run build
```

This creates a `build` folder with production files.

### 3.2 Deploy to Netlify

#### Option A: Deploy via Netlify Dashboard

1. **Go to [Netlify.com](https://netlify.com)**
   - Sign up/Login with GitHub

2. **Create New Site**
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub
   - Select your repository

3. **Configure Build Settings**
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

4. **Add Environment Variables**
   - Go to Site settings → Environment variables
   - Add:
     ```
     REACT_APP_API_URL=https://your-railway-app.railway.app/api
     ```
   - Replace with your actual Railway backend URL

5. **Deploy**
   - Click "Deploy site"
   - Wait for build to complete

#### Option B: Deploy via Netlify CLI

1. **Install Netlify CLI:**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify:**
   ```bash
   netlify login
   ```

3. **Navigate to frontend folder:**
   ```bash
   cd frontend
   ```

4. **Initialize Netlify:**
   ```bash
   netlify init
   ```
   - Follow prompts
   - Set build command: `npm run build`
   - Set publish directory: `build`

5. **Deploy:**
   ```bash
   netlify deploy --prod
   ```

### 3.3 Configure Netlify Redirects

Create `frontend/public/_redirects` (if not exists):
```
/*    /index.html   200
```

This ensures React Router works correctly.

---

## Step 4: Update Frontend API URL

After getting your Railway backend URL:

1. **Update Netlify Environment Variable:**
   - Go to Netlify Dashboard → Site settings → Environment variables
   - Update `REACT_APP_API_URL` to your Railway URL
   - Trigger a new deployment

2. **Or update `frontend/.env.production`:**
   ```env
   REACT_APP_API_URL=https://your-railway-app.railway.app/api
   ```
   - Commit and push to trigger new deployment

---

## Step 5: Configure CORS (if needed)

If you get CORS errors, update `backend/server.js`:

```javascript
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://your-netlify-app.netlify.app',
    'https://your-custom-domain.com'
  ],
  credentials: true
}));
```

Or allow all origins (for development):
```javascript
app.use(cors({
  origin: '*',
  credentials: true
}));
```

---

## Step 6: Test Your Deployment

1. **Test Backend:**
   - Visit: `https://your-railway-app.railway.app/api/health`
   - Should return: `{"status":"OK","message":"Apex Management API is running"}`

2. **Test Frontend:**
   - Visit your Netlify URL
   - Try logging in
   - Test all features

---

## Step 7: Custom Domain (Optional)

### Netlify Custom Domain:
1. Go to Site settings → Domain management
2. Click "Add custom domain"
3. Follow instructions to configure DNS

### Railway Custom Domain:
1. Go to Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed

---

## Troubleshooting

### Backend Issues:

1. **Build fails on Railway:**
   - Check build logs in Railway dashboard
   - Ensure `package.json` has correct scripts
   - Verify all dependencies are listed

2. **Database connection fails:**
   - Verify `MONGODB_URI` in Railway environment variables
   - Check MongoDB Atlas IP whitelist (add `0.0.0.0/0` for Railway)
   - Ensure connection string is correct

3. **Port issues:**
   - Railway automatically sets `PORT` environment variable
   - Don't hardcode port in code

### Frontend Issues:

1. **API calls fail:**
   - Check `REACT_APP_API_URL` in Netlify environment variables
   - Verify backend is running and accessible
   - Check browser console for CORS errors

2. **Build fails:**
   - Check build logs in Netlify dashboard
   - Ensure all dependencies are in `package.json`
   - Verify Node.js version compatibility

3. **Routing doesn't work:**
   - Ensure `_redirects` file exists in `public` folder
   - Verify Netlify redirect rules

---

## Quick Reference

### Railway Backend URL Format:
```
https://your-app-name.railway.app
```

### Netlify Frontend URL Format:
```
https://your-app-name.netlify.app
```

### Environment Variables Summary:

**Backend (Railway):**
- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV=production`
- `PORT` (auto-set by Railway)

**Frontend (Netlify):**
- `REACT_APP_API_URL`

---

## Support

If you encounter issues:
1. Check Railway logs: Project → Deployments → View logs
2. Check Netlify logs: Site → Deploys → View build log
3. Check browser console for frontend errors
4. Verify all environment variables are set correctly

---

## Next Steps

After successful deployment:
1. Test all user roles (Employee, Admin, Manager)
2. Create initial manager account using seed script
3. Set up monitoring (optional)
4. Configure backups for MongoDB Atlas
5. Set up custom domains (optional)

