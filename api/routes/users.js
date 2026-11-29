const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const router = express.Router();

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
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        const envUser = process.env.ADMIN_ID;
        const envPass = process.env.ADMIN_PASSWORD;

        // Direct match with .env admin credentials only
        if (envUser && envPass && email.trim().toLowerCase() === envUser.trim().toLowerCase() && password === envPass) {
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

module.exports = router;
