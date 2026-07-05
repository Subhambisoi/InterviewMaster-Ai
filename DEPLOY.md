# Deployment & GitHub Publishing Guide

This guide walks you through publishing the project to your GitHub account (`subhambisoi`) and deploying it live.

---

## 1. Pushing to GitHub

Because Git pushes require your personal credential permissions, you must run the following commands on your machine:

### Step A: Authenticate GitHub on your Terminal
Run the login command in your terminal:
```powershell
gh auth login
```
*Follow the interactive instructions (select **GitHub.com**, choose **HTTPS**, select **Yes** to log in with a browser, and paste the generated one-time code to authenticate).*

### Step B: Create and Push to GitHub Repository
Once authenticated, run these commands in the project folder (`genaiproj`):
```powershell
# 1. Commit any remaining files locally
git add .
git commit -m "Initial commit of InterviewMaster AI"

# 2. Create the remote repository on your GitHub account and push it
gh repo create genaiproj --public --source=. --push
```
Your code will be live on [https://github.com/subhambisoi/genaiproj](https://github.com/subhambisoi/genaiproj) immediately!

---

## 2. Deploying Live & Public (Full-Stack Setup)

To make your project live, we split it into Frontend Hosting, Backend Hosting, and a Cloud Database. All of these have **free tiers**.

### Phase A: Database (MongoDB Atlas)
Instead of local MongoDB, use MongoDB Atlas:
1. Sign up on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0 Sandbox Cluster**.
3. Under **Database Access**, create a database user (username and password).
4. Under **Network Access**, add `0.0.0.0/0` (Allows connections from hosting servers like Render).
5. Copy your **Connection URI string** (looks like `mongodb+srv://<username>:<password>@cluster0.abc.mongodb.net/genaiproj?retryWrites=true&w=majority`).

---

### Phase B: Backend Server (Render.com)
Deploy your Node.js/Express app to [Render](https://render.com):
1. Sign up/Log in using your GitHub account (`subhambisoi`).
2. Go to **Dashboard** -> **New** -> **Web Service** -> Link your GitHub repository `genaiproj`.
3. Configure the settings:
   - **Root Directory:** (leave empty)
   - **Build Command:** `npm install`
   - **Start Command:** `node src/index.js` (or whatever your entrypoint file is)
4. Add **Environment Variables (Advanced):**
   - `PORT` = `3000`
   - `MONGO_URI` = *(Your MongoDB Atlas URI)*
   - `JWT_SECRET` = *(Any secure password string)*
   - `GEMINI_API_KEY` = *(Your Google Gemini API Key)*
5. Click **Deploy Web Service**. Once deployed, Render provides a URL (e.g., `https://genaiproj-backend.onrender.com`).

---

### Phase C: Frontend (Vercel)
Deploy your React/Vite frontend to [Vercel](https://vercel.com):
1. Sign up/Log in using GitHub.
2. Click **Add New** -> **Project** -> Import the `genaiproj` repository.
3. Configure the build:
   - **Framework Preset:** `Vite`
   - **Root Directory:** select `frontend` folder.
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add **Environment Variables:**
   - Add `VITE_API_URL` = `https://genaiproj-backend.onrender.com/api` (This links the frontend to your Render backend API).
5. Click **Deploy**. Vercel will build the frontend and provide a live URL (e.g., `https://genaiproj.vercel.app`).
