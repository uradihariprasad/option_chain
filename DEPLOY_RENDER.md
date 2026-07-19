# Deploy to Render - Step by Step Guide

## Option 1: One-Click Deploy with Blueprint (Recommended)

### Step 1: Push Code to GitHub
```bash
# Initialize git if not already
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Option Chain Intelligence Platform"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git

# Push to GitHub
git push -u origin main
```

### Step 2: Deploy on Render
1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New"** → **"Blueprint"**
3. Connect your GitHub repository
4. Render will automatically detect `render.yaml` and create:
   - PostgreSQL Database
   - Web Service (Next.js App)
5. Click **"Apply"** to deploy

### Step 3: Run Database Migrations
After deployment, open the **Shell** tab in your web service and run:
```bash
npx drizzle-kit push
```

---

## Option 2: Manual Deployment

### Step 1: Create PostgreSQL Database

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click **"New"** → **"PostgreSQL"**
3. Configure:
   - **Name**: `option-chain-db`
   - **Database**: `option_chain_db`
   - **User**: `option_chain_user`
   - **Region**: Choose closest to your users
   - **Plan**: Free (for testing) or Starter (for production)
4. Click **"Create Database"**
5. Copy the **External Database URL** (you'll need this)

### Step 2: Create Web Service

1. Click **"New"** → **"Web Service"**
2. Connect your GitHub repository
3. Configure:
   - **Name**: `option-chain-intelligence`
   - **Region**: Same as database
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Plan**: Free or Starter

### Step 3: Add Environment Variables

In the web service settings, add these environment variables:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | `postgresql://option_chain_user:PASSWORD@HOST:5432/option_chain_db` |

> ⚠️ Replace with your actual database connection string from Step 1

### Step 4: Deploy
1. Click **"Create Web Service"**
2. Wait for the build to complete (5-10 minutes)
3. Once deployed, open the Shell tab and run:
   ```bash
   npx drizzle-kit push
   ```

---

## Post-Deployment Setup

### 1. Verify Deployment
Visit your app URL: `https://your-app-name.onrender.com`

### 2. Test Health Check
```bash
curl https://your-app-name.onrender.com/api/health
```
Should return: `{"status":"ok"}`

### 3. Test the Application
1. Open the app in browser
2. Enter your Upstox Access Token
3. Search for any F&O stock (e.g., RELIANCE, NIFTY)

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ Yes | PostgreSQL connection string |
| `NODE_ENV` | ✅ Yes | Set to `production` |

---

## Troubleshooting

### Build Fails
- Check Node.js version (requires 18+)
- Ensure all dependencies are in `package.json`

### Database Connection Error
- Verify `DATABASE_URL` is correct
- Check if database is in same region as web service
- Ensure database is running (check Render dashboard)

### App Crashes on Start
- Check logs in Render dashboard
- Ensure `npm run start` works locally
- Verify all environment variables are set

### Slow Cold Starts (Free Plan)
- Free plan spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- Upgrade to Starter plan for always-on service

---

## Upgrade Recommendations for Production

### Database
- **Free**: 256 MB storage, shared CPU (dev/testing only)
- **Starter** ($7/mo): 1 GB storage, better performance
- **Standard** ($20/mo): 10 GB storage, dedicated resources

### Web Service
- **Free**: Spins down after inactivity, 512 MB RAM
- **Starter** ($7/mo): Always on, 512 MB RAM
- **Standard** ($25/mo): 2 GB RAM, better for high traffic

---

## Custom Domain (Optional)

1. Go to your web service settings
2. Click **"Custom Domains"**
3. Add your domain (e.g., `optionchain.yourdomain.com`)
4. Update DNS records as instructed
5. Render provides free SSL certificate

---

## Monitoring

Render provides:
- **Logs**: Real-time application logs
- **Metrics**: CPU, Memory, Request count
- **Alerts**: Set up notifications for failures

Access via: Dashboard → Your Service → Logs/Metrics

---

## Support

- [Render Documentation](https://render.com/docs)
- [Render Community](https://community.render.com/)
- [Next.js on Render Guide](https://render.com/docs/deploy-nextjs-app)
