const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * Middleware: Verify JWT token from Authorization header.
 * Protects POST/PUT/DELETE routes — only authenticated admin can write.
 */
const getTokenFromCookies = (cookieHeader) => {
    if (!cookieHeader || typeof cookieHeader !== "string") return null;
    const parts = cookieHeader.split(";");
    for (const part of parts) {
        const [rawKey, ...rest] = part.trim().split("=");
        if (rawKey === "nexio_token") {
            try {
                return decodeURIComponent(rest.join("="));
            } catch {
                return null;
            }
        }
    }
    return null;
};

const requireAuth = (req, res, next) => {
    if (!JWT_SECRET) {
        return res.status(500).json({ error: "Server authentication configuration error." });
    }
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.split(" ")[1];
    } else {
        token = getTokenFromCookies(req.headers.cookie);
    }

    if (!token) {
        return res.status(401).json({ error: "Authentication required. Please login." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Session expired. Please login again." });
        }
        return res.status(401).json({ error: "Invalid token. Please login again." });
    }
};

/**
 * Middleware: Require admin role after token verification.
 */
const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ error: "Admin access required." });
    }
    next();
};

module.exports = { requireAuth, requireAdmin };
