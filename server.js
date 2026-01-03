// Node.js Express server for KidLearn authentication
const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "kidlearn_secret_key_2025";

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("."));

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "kidlearn_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
};

// Create connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log("✅ Database connected successfully");
        connection.release();
    } catch (error) {
        console.error("❌ Database connection failed:", error.message);
        console.log("💡 Make sure MySQL is running and database exists");
    }
}

// Authentication middleware
const authenticateToken = async(req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Access token required" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ message: "Invalid or expired token" });
    }
};

// Routes

// Register new user
app.post("/api/register", async(req, res) => {
    try {
        const { fullName, email, password } = req.body;

        // Validate input
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        if (password.length < 6) {
            return res
                .status(400)
                .json({ message: "Password must be at least 6 characters" });
        }

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            "SELECT id FROM users WHERE email = ? OR username = ?", [email, email]
        );

        if (existingUsers.length > 0) {
            return res
                .status(400)
                .json({ message: "User already exists with this email" });
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert new user
        const [result] = await pool.execute(
            "INSERT INTO users (full_name, email, username, password_hash) VALUES (?, ?, ?, ?)", [fullName, email, email, passwordHash]
        );

        res.status(201).json({
            message: "User registered successfully",
            userId: result.insertId,
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Login user
app.post("/api/login", async(req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res
                .status(400)
                .json({ message: "Username and password are required" });
        }

        // Find user
        const [users] = await pool.execute(
            "SELECT id, full_name, email, username, password_hash FROM users WHERE email = ? OR username = ?", [username, username]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Generate JWT token
        const token = jwt.sign({
                userId: user.id,
                email: user.email,
                username: user.username,
            },
            JWT_SECRET, { expiresIn: "24h" }
        );

        // Store session in database
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
        await pool.execute(
            "INSERT INTO user_sessions (user_id, token, expires_at) VALUES (?, ?, ?)", [user.id, token, expiresAt]
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user.id,
                fullName: user.full_name,
                email: user.email,
                username: user.username,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Logout user
app.post("/api/logout", authenticateToken, async(req, res) => {
    try {
        const token = req.headers["authorization"].split(" ")[1];

        // Remove session from database
        await pool.execute("DELETE FROM user_sessions WHERE token = ?", [token]);

        res.json({ message: "Logout successful" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Get user profile
app.get("/api/profile", authenticateToken, async(req, res) => {
    try {
        const [users] = await pool.execute(
            "SELECT id, full_name, email, username, created_at FROM users WHERE id = ?", [req.user.userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json({ user: users[0] });
    } catch (error) {
        console.error("Profile error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Get learning progress
app.get("/api/progress", authenticateToken, async(req, res) => {
    try {
        const [progress] = await pool.execute(
            `
            SELECT lp.module_name, lp.progress_percentage, lp.total_time_minutes, lp.last_activity
            FROM learning_progress lp
            JOIN child_profiles cp ON lp.child_id = cp.id
            WHERE cp.parent_id = ?
        `, [req.user.userId]
        );

        res.json({ progress });
    } catch (error) {
        console.error("Progress error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

// Serve static files
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "dashboard.html"));
});

// Start server
app.listen(PORT, async() => {
    console.log(`🚀 KidLearn server running on http://localhost:${PORT}`);
    console.log("📚 Available endpoints:");
    console.log("   GET  /              - Login page");
    console.log("   GET  /dashboard     - Dashboard (requires auth)");
    console.log("   POST /api/register  - Register new user");
    console.log("   POST /api/login     - User login");
    console.log("   POST /api/logout    - User logout");
    console.log("   GET  /api/profile   - Get user profile");
    console.log("   GET  /api/progress  - Get learning progress");

    await testConnection();
});

module.exports = app;