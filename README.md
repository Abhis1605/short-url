# 🔗 ShortURL

A modern, full-stack URL shortener application with user authentication, analytics, and role-based access control.

## 📌 Overview

**ShortURL** is a web application that allows users to convert long URLs into concise, shareable short links. Each shortened URL tracks visitor engagement through click analytics, enabling users to understand link performance. The platform supports user authentication via JWT tokens and provides admin capabilities for managing all URLs in the system.

**Problem Solved:** Long URLs are cumbersome to share in social media, documents, and communications. ShortURL generates memorable short IDs while maintaining visitor analytics for campaign tracking.

**Who It's For:** Marketers, developers, content creators, and anyone needing shareable, trackable links.

---

## 🚀 Features

- **User Authentication** – Secure signup/login system with JWT token-based authentication
- **URL Shortening** – Generate unique short IDs for any long URL using the `shortid` library
- **Visit Analytics** – Track and view click history with timestamps for each shortened link
- **User-Specific URLs** – Each user sees only their own shortened URLs
- **Admin Dashboard** – Admin users can view all URLs across the system
- **Role-Based Access Control** – Support for NORMAL and ADMIN user roles
- **Persistent Storage** – MongoDB integration for reliable data persistence
- **Cookie-Based Sessions** – Automatic session management via JWT tokens in cookies

---

## 🛠 Tech Stack

| Category | Technologies |
|----------|--------------|
| **Runtime** | Node.js |
| **Framework** | Express.js v5.2.1 |
| **Database** | MongoDB |
| **ODM** | Mongoose v9.3.3 |
| **Authentication** | JWT (jsonwebtoken v9.0.3) |
| **View Engine** | EJS v5.0.1 |
| **ID Generation** | shortid v2.2.17, nanoid v5.1.7, uuid v13.0.0 |
| **Middleware** | Cookie-parser v1.4.7 |
| **Dev Tools** | Nodemon v3.1.14 |

---

## 📂 Project Structure

```
short-url/
├── index.js              # Main application entry point, server configuration
├── connect.js            # MongoDB connection utility
├── package.json          # Project metadata and dependencies
│
├── controllers/
│   ├── url.js            # Business logic for URL shortening and analytics
│   └── user.js           # User signup and login logic
│
├── models/
│   ├── url.js            # Mongoose schema for shortened URLs
│   └── user.js           # Mongoose schema for user accounts
│
├── routes/
│   ├── staticRouter.js    # Static pages (login, signup, home dashboard)
│   ├── url.js            # URL shortening and analytics endpoints
│   └── user.js           # User authentication endpoints
│
├── middlewares/
│   └── auth.js           # JWT authentication and role-based access control
│
├── service/
│   └── auth.js           # JWT token creation and verification logic
│
└── views/
    ├── home.ejs          # Dashboard displaying user's shortened URLs
    ├── login.ejs         # Login form
    └── signup.ejs        # User registration form
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local instance or Atlas cluster)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd short-url
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure MongoDB connection**
   - Open `index.js` and verify the MongoDB connection string:
   ```javascript
   connectToMongoDB("mongodb://127.0.0.1:27017/url-shortner")
   ```
   - For MongoDB Atlas, replace with your connection string

4. **Start the development server**
   ```bash
   npm start
   ```
   - Server runs on `http://localhost:3001`
   - The server watches for file changes (nodemon enabled)

5. **Access the application**
   - Open your browser and navigate to `http://localhost:3001`
   - Sign up for a new account or log in

---

## 💡 Usage

### Create a Shortened URL

1. Log in to your account
2. On the home dashboard, paste your long URL in the input field
3. Click "Shorten" to generate a short ID
4. Share the generated short link: `http://localhost:3001/url/{shortId}`

### View Analytics

- Navigate to `/url/analytics/{shortId}` to see click statistics
- Response includes total clicks and detailed visit history with timestamps

### Admin Panel

1. Admin users can access `/admin/urls`
2. View all shortened URLs across all users (requires ADMIN role)

### Example API Requests

**Create a shortened URL:**
```bash
POST /url
Content-Type: application/json

{
  "url": "https://www.example-long-url.com/path/to/page?param=value"
}
```

**Get analytics:**
```bash
GET /url/analytics/abc123
```

**User signup:**
```bash
POST /user
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure_password"
}
```

**User login:**
```bash
POST /user/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure_password"
}
```

---

## 🧩 Key Implementation Insights

### 1. JWT Authentication with Cookie Storage

The application uses JWT tokens stored in HTTP cookies for session management:

```javascript
// service/auth.js - Token generation
function setUser(user) {
    return jwt.sign({
        _id: user._id,
        email: user.email,
        role: user.role
    }, secret)
}

// controllers/user.js - Login handler
const token = setUser(user)
res.cookie("token", token)  // Store JWT in secure cookie
```

**Why This Approach:** Cookies are automatically sent with each request, providing seamless session management without requiring manual token handling on the client side.

---

### 2. Role-Based Access Control Middleware

The `restrictTo` middleware enforces role-based authorization:

```javascript
// middlewares/auth.js
function restrictTo(roles = []) {
    return function(req, res, next) {
        if (!req.user) return res.redirect("/login")
        if (!roles.includes(req.user.role)) return res.end("/Unauthorized")
        return next()
    }
}

// routes/staticRouter.js - Usage
router.get("/admin/urls", restrictTo(["ADMIN"]), async (req, res) => {
    const allurls = await URL.find({})
    return res.render("home", { urls: allurls })
})
```

**Key Feature:** The `restrictTo` middleware prevents unauthorized access by checking user roles before executing route handlers.

---

### 3. Visit Tracking & Analytics

When a shortened URL is clicked, the application automatically logs the visit:

```javascript
// index.js - Redirect with visit tracking
app.get('/url/:shortId', async (req, res) => {
    const shortId = req.params.shortId
    const entry = await URL.findOneAndUpdate(
        { shortId },
        {
            $push: {
                visitHistory: {
                    timestamp: Date.now()
                }
            }
        }
    )
    res.redirect(entry.redirectURL)
})
```

**Implementation Detail:** Uses MongoDB's `$push` operator to append visit records without fetching the entire history, making it efficient for high-traffic links.

---

### 4. User-Specific Data Isolation

Users only see their own shortened URLs through filtered queries:

```javascript
// routes/staticRouter.js - Home dashboard
router.get("/", async (req, res) => {
    if (!req.user) return res.redirect("/login")
    const allUrls = await URL.find({ createdBy: req.user._id })
    return res.render('home', { urls: allUrls })
})
```

**Security Benefit:** The `createdBy` field references the user's ObjectId, ensuring data isolation and privacy.

---

## 📸 Screenshots / Demo

*Suggested sections for enhancement:*
- Add screenshot of the signup/login form
- Add screenshot of the dashboard showing shortened URLs
- Add screenshot of the analytics page
- Add a GIF demonstrating the URL shortening workflow

---


> **Note:** The current implementation uses hardcoded values. For production, these should be moved to a `.env` file.


## 📜 License

This project is licensed under the ISC License. See the `package.json` file for details.

---

**Built with ❤️ for simplifying URL sharing.**
