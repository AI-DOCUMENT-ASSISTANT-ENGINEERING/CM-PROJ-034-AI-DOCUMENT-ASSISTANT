const express = require("express");
const crypto = require("node:crypto");

const {
    rateLimit
} = require("express-rate-limit");

const {
    registerUser,
    loginUser,
    getProfile,
    logoutUser
} = require("../controllers/authController");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const router = express.Router();

// Request ID
router.use((req, res, next) => {
    req.requestId = crypto.randomUUID();
    next();
});

// Rate limiting
const authLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 20,

    standardHeaders: true,

    legacyHeaders: false,

    handler: (req, res) => {

        return res.status(429).json({
            error: {
                code: "RATE_LIMITED",
                message:
                    "Too many requests. Please try again later.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }
});

// Public endpoints
router.post("/register", authLimiter, registerUser);

router.post("/login", authLimiter, loginUser);

// Protected endpoints
router.get("/me", authenticateUser, getProfile);

router.post("/logout", authenticateUser, logoutUser);

module.exports = router;