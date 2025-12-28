# Quick Deployment Checklist

## 🚀 Backend Deployment (Railway)

1. **Push code to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push
   ```

2. **Go to Railway.app**
   - Login with GitHub
   - New Project → Deploy from GitHub
   - Select repository
   - **Root Directory**: `backend`

3. **Add Environment Variables in Railway:**
   ```
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key_here
   NODE_ENV=production
   ```

4. **Get Backend URL:**
   - Settings → Domains
   - Copy URL (e.g., `https://apex-backend.railway.app`)

---

## 🌐 Frontend Deployment (Netlify)

1. **Go to Netlify.com**
   - Login with GitHub
   - Add new site → Import from GitHub
   - Select repository

2. **Configure Build Settings:**
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`

3. **Add Environment Variable:**
   ```
   REACT_APP_API_URL=https://your-railway-app.railway.app/api
   ```
   (Replace with your actual Railway URL)

4. **Deploy!**

---

## ✅ Post-Deployment

1. Test backend: `https://your-app.railway.app/api/health`
2. Test frontend login
3. Create manager account (if needed)

---

## 🔧 Common Issues

- **CORS Error**: Update CORS in `backend/server.js` to include Netlify URL
- **API Not Found**: Check `REACT_APP_API_URL` in Netlify env vars
- **Build Fails**: Check build logs for missing dependencies

