const express = require("express");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const router = express.Router();

const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

const loginRateLimiter = (req, res, next) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const record = loginAttempts.get(ip) || { count: 0, resetTime: now + LOGIN_WINDOW_MS };

    if (now > record.resetTime) {
        record.count = 1;
        record.resetTime = now + LOGIN_WINDOW_MS;
    } else {
        record.count += 1;
    }
    loginAttempts.set(ip, record);

    if (loginAttempts.size > 1000) {
        for (const [key, val] of loginAttempts.entries()) {
            if (now > val.resetTime) loginAttempts.delete(key);
        }
    }

    if (record.count > MAX_LOGIN_ATTEMPTS) {
        return res.status(429).json({
            error: "Too many login attempts. Please try again in 15 minutes."
        });
    }
    next();
};

const safeCompare = (a, b) => {
    const bufA = Buffer.from(String(a));
    const bufB = Buffer.from(String(b));
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

userSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString();
        delete returnedObject._id;
        delete returnedObject.__v;
    }
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

// POST login authentication — returns JWT token
router.post("/login", loginRateLimiter, async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const envUser = process.env.ADMIN_ID;
        const envPass = process.env.ADMIN_PASSWORD;

        // Direct match with .env admin credentials only (timing-safe)
        if (envUser && envPass && email.trim().toLowerCase() === envUser.trim().toLowerCase() && safeCompare(password, envPass)) {
            const userData = {
                email: envUser,
                name: envUser.split('@')[0],
                role: "admin",
                avatar: envUser.charAt(0).toUpperCase(),
                loginTime: new Date().toISOString()
            };

            // Generate JWT token — role is verified server-side, not from client
            const token = jwt.sign(
                { email: userData.email, role: userData.role },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || "24h" }
            );

            const isProd = process.env.NODE_ENV === "production";
            res.cookie("nexio_token", token, {
                httpOnly: true,
                secure: isProd,
                sameSite: isProd ? "none" : "lax",
                maxAge: 24 * 60 * 60 * 1000,
                path: "/"
            });

            return res.json({
                success: true,
                message: "Login successful",
                token,
                user: userData
            });
        }

        return res.status(401).json({ error: "Invalid email or password." });
    } catch (error) {
        res.status(500).json({ error: "Login failed. Please try again." });
    }
});

// POST logout — clears HttpOnly auth cookie
router.post("/logout", (req, res) => {
    const isProd = process.env.NODE_ENV === "production";
    res.clearCookie("nexio_token", {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        path: "/"
    });
    return res.json({ success: true, message: "Logged out." });
});

module.exports = router;
