# Deployment Guide - Sticky Notes Application

This guide will help you deploy your Sticky Notes application to free hosting services.

## Architecture
- **Frontend (Angular)**: Deployed as static site
- **Backend (Node.js/Express)**: Deployed as web service
- **Database**: MongoDB Atlas (Free tier)
- **Cache**: Upstash Redis (Free tier)

---

## Prerequisites

Before deploying, you'll need accounts on:
1. [Render.com](https://render.com) - Free hosting
2. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Free database
3. [Upstash](https://upstash.com) - Free Redis cache

---

## Step 1: Setup MongoDB Atlas (Database)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free account
2. Create a new cluster (choose the free M0 tier)
3. Create a database user:
   - Go to Database Access → Add New Database User
   - Choose Password authentication
   - Save the username and password
4. Whitelist all IPs:
   - Go to Network Access → Add IP Address
   - Choose "Allow Access from Anywhere" (0.0.0.0/0)
5. Get your connection string:
   - Go to Clusters → Connect → Connect your application
   - Copy the connection string (should look like: `mongodb+srv://username:password@cluster.mongodb.net/`)
   - Replace `<password>` with your actual password
   - Add database name: `mongodb+srv://username:password@cluster.mongodb.net/notes-app?retryWrites=true&w=majority`

---

## Step 2: Setup Upstash Redis (Optional - for caching)

1. Go to [Upstash](https://upstash.com) and create a free account
2. Create a new Redis database
3. Copy the connection details:
   - Endpoint (REDIS_HOST)
   - Port (REDIS_PORT)
   - Password (REDIS_PASSWORD)

---

## Step 3: Deploy to Render

### Option A: Deploy via GitHub (Recommended)

1. Push your code to GitHub (already done!)
2. Go to [Render Dashboard](https://dashboard.render.com)
3. Click "New" → "Blueprint"
4. Connect your GitHub repository
5. Render will automatically detect the `render.yaml` file
6. Configure environment variables in Render dashboard:

   **For notes-api service:**
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Generate using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `CLIENT_ORIGIN`: Will be your frontend URL (e.g., `https://notes-ui.onrender.com`)
   - `REDIS_HOST`: Your Upstash Redis host
   - `REDIS_PORT`: 6379
   - `REDIS_PASSWORD`: Your Upstash Redis password

   **For notes-ui service:**
   - `API_URL`: Will be your backend URL (e.g., `https://notes-api.onrender.com`)

7. Click "Apply" to start deployment

### Option B: Manual Deployment

**Backend (notes-api):**
1. Go to Render Dashboard → New → Web Service
2. Connect your GitHub repository
3. Configure:
   - Name: `notes-api`
   - Environment: `Node`
   - Build Command: `cd notes-api && npm install && npm run build`
   - Start Command: `cd notes-api && npm start`
   - Add all environment variables listed above
4. Create service

**Frontend (notes-ui):**
1. Go to Render Dashboard → New → Static Site
2. Connect your GitHub repository
3. Configure:
   - Name: `notes-ui`
   - Build Command: `cd notes-ui && npm install && npm run build`
   - Publish Directory: `notes-ui/dist/notes-ui/browser`
4. Add environment variable:
   - `API_URL`: Your backend URL from step 1
5. Create site

---

## Step 4: Update Frontend Configuration

After getting your backend URL, update the frontend to use it:

1. In `notes-ui/src/environments/environment.prod.ts`, ensure API URL is set correctly
2. The build process should use the `API_URL` environment variable from Render

---

## Step 5: Post-Deployment Configuration

1. **Update CORS Settings:**
   - In Render dashboard, go to your backend service
   - Update `CLIENT_ORIGIN` environment variable with your frontend URL
   - Redeploy the service

2. **Seed Templates (Optional):**
   ```bash
   # Connect to your deployed backend via Render Shell
   npm run seed:templates
   ```

---

## Alternative Free Hosting Options

### Railway.app
- Similar to Render
- Free tier: 500 hours/month
- Easy GitHub integration
- Supports monorepo deployments

### Fly.io
- Free tier: 3 shared-cpu-1x VMs
- Good for Node.js apps
- Requires Dockerfile

### Vercel + Serverless Functions
- Best for frontend
- Can deploy Angular app easily
- Backend would need to be adapted to serverless functions

### Netlify
- Great for static sites (frontend)
- Can use Netlify Functions for simple APIs
- Would require significant backend refactoring

---

## Monitoring Your Deployment

1. **Render Dashboard:**
   - View logs in real-time
   - Monitor service health
   - View metrics

2. **Health Check:**
   - Backend: `https://your-api.onrender.com/health`
   - Frontend: `https://your-ui.onrender.com`

---

## Troubleshooting

### Common Issues:

1. **Build fails:**
   - Check build logs in Render dashboard
   - Ensure all dependencies are in package.json
   - Verify Node.js version compatibility

2. **Environment variables not working:**
   - Double-check variable names match exactly
   - Restart the service after updating variables

3. **Database connection fails:**
   - Verify MongoDB Atlas connection string
   - Ensure IP whitelist includes 0.0.0.0/0
   - Check database user permissions

4. **CORS errors:**
   - Update `CLIENT_ORIGIN` with correct frontend URL
   - Ensure no trailing slashes in URLs

5. **Redis connection fails:**
   - Verify Upstash credentials
   - Check if Redis is required for your deployment
   - Consider making Redis optional for initial deployment

---

## Free Tier Limitations

**Render Free Tier:**
- Services spin down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- 750 hours/month per service

**MongoDB Atlas Free Tier:**
- 512 MB storage
- Shared cluster
- No backups

**Upstash Free Tier:**
- 10,000 commands/day
- 256 MB storage

---

## Cost Optimization Tips

1. Consider making Redis optional for free tier
2. Implement aggressive caching to reduce database calls
3. Use MongoDB indexes efficiently
4. Monitor Render logs to prevent unnecessary restarts

---

## Next Steps

1. Deploy the application following the steps above
2. Test all functionality
3. Set up custom domain (optional)
4. Configure SSL certificates (automatic with Render)
5. Set up monitoring and alerts
6. Consider upgrading to paid tiers for production use

---

## Support

For deployment issues:
- Render: https://render.com/docs
- MongoDB Atlas: https://docs.atlas.mongodb.com/
- Upstash: https://docs.upstash.com/

Good luck with your deployment! 🚀
