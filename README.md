# Kaftan Elegance - E-commerce Store

A modern, responsive e-commerce website for Algerian Kaftans, featuring a public storefront and a secure admin dashboard.

## Features

-   **Public Store**: Browse products, view details (multilingual), and place orders (Cash on Delivery).
-   **Admin Dashboard**: Secure area to manage products (CRUD) and orders.
-   **Authentication**: Session-based login system for administrators.
-   **Tech Stack**: Node.js, Express, Vanilla HTML/CSS/JS.

## Local Development

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Start the server:
    ```bash
    npm start
    ```
3.  Open `http://localhost:3000` in your browser.

## Deployment on Render.com

This project is ready for deployment on Render.

1.  **Create a New Web Service** on Render.
2.  **Connect your repository**.
3.  **Settings**:
    -   **Runtime**: Node
    -   **Build Command**: `npm install`
    -   **Start Command**: `node server.js`
4.  **Environment Variables** (Optional but recommended):
    -   `SESSION_SECRET`: Set a long random string for session security.
    -   `PORT`: Render sets this automatically (default is usually 10000), the app handles it.

## Admin Credentials

-   **Username**: `admin`
-   **Password**: `1234`

## Project Structure

-   `server.js`: Main backend entry point.
-   `index.html`: Public storefront.
-   `dashboard.html`: Admin interface (protected).
-   `login.html`: Admin login page.
-   `data/`: JSON files for storing products and orders.
-   `assets/`: Images and static resources.
