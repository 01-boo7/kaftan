# Deployment Guide for Render.com

This project is fully configured and ready for deployment. Since I cannot access your personal GitHub or Render accounts, please follow these simple steps to go live.

## Prerequisites
-   A [GitHub](https://github.com) account.
-   A [Render](https://render.com) account.

## Step 1: Push to GitHub

1.  **Create a new repository** on GitHub (e.g., `kaftan-elegance`).
2.  **Push your local code** to the new repository by running these commands in your terminal:

```bash
# Link your local repo to GitHub (replace URL with your repo URL)
git remote add origin https://github.com/YOUR_USERNAME/kaftan-elegance.git

# Rename branch to main
git branch -M main

# Push the code
git push -u origin main
```

## Step 2: Deploy on Render

1.  Log in to your **Render Dashboard**.
2.  Click **New +** and select **Web Service**.
3.  Connect your **GitHub account** if you haven't already.
4.  Select the `kaftan-elegance` repository you just pushed.
5.  **Configure the Service**:
    -   **Name**: `kaftan-elegance` (or any name you like)
    -   **Region**: Choose the one closest to you (e.g., Frankfurt).
    -   **Branch**: `main`
    -   **Root Directory**: (Leave blank)
    -   **Runtime**: `Node`
    -   **Build Command**: `npm install` (Render usually detects this)
    -   **Start Command**: `node server.js` (Render usually detects this)
    -   **Instance Type**: `Free`
6.  **Environment Variables** (Optional):
    -   Key: `SESSION_SECRET`
    -   Value: (Enter a long random string, e.g., `super-secret-key-999`)
7.  Click **Create Web Service**.

## Step 3: Verification

Render will start building your app. Once it says **Live**, click the URL provided (e.g., `https://kaftan-elegance.onrender.com`).

-   **Public Store**: Visit `/index.html` (or just the root URL).
-   **Admin Dashboard**: Visit `/dashboard.html`. You should be redirected to login.
-   **Login**: Use `admin` / `1234`.

## Troubleshooting

-   **Logs**: Check the "Logs" tab in Render if the build fails.
-   **Port**: The app is configured to use `process.env.PORT`, which Render provides automatically.
