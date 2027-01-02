const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");
const mongoose = require("mongoose");

const User = require("../models/User");

const authenticateUser = async (req, res, next) => {

    req.requestId = req.requestId || crypto.randomUUID();

    const unauthorized = () => {
        return res.status(401).json({
            error: {
                code: "AUTH_REQUIRED",
                message: "Authentication required.",
                request_id: req.requestId,
                retryable: false
            }
        });
    };

    try {

        const authorization = req.headers.authorization;

        if (
            !authorization ||
            !authorization.startsWith("Bearer ")
        ) {
            return unauthorized();
        }

        const token = authorization.slice(7).trim();

        if (!token) {
            return unauthorized();
        }

        const secret = process.env.JWT_SECRET;

        if (!secret || secret.length < 64) {
            return res.status(500).json({
                error: {
                    code: "INTERNAL_ERROR",
                    message: "Authentication service unavailable.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        // Verify JWT signature and expiration
        const decoded = jwt.verify(token, secret, {
            algorithms: ["HS256"],
            issuer: "ai-document-assistant",
            audience: "ai-document-assistant-web"
        });

        if (
            typeof decoded !== "object" ||
            !mongoose.isObjectIdOrHexString(decoded.sub) ||
            !Number.isInteger(decoded.tokenVersion) ||
            !Number.isInteger(decoded.exp)
        ) {
            return unauthorized();
        }

        // Check whether user still exists
        const user = await User.findById(decoded.sub)
            .select("name email isActive tokenVersion createdAt")
            .lean();

        if (!user || !user.isActive) {
            return unauthorized();
        }

        // Reject previously revoked tokens
        if (user.tokenVersion !== decoded.tokenVersion) {
            return unauthorized();
        }

        // Attach authenticated user to request
        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            createdAt: user.createdAt,
            tokenVersion: user.tokenVersion
        };

        next();

    } catch (error) {

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return unauthorized();
        }
        if (
    error.name === "MongoServerSelectionError" ||
    error.name === "MongooseServerSelectionError" ||
    error.name === "MongoNetworkError" ||
    error.name === "MongoNetworkTimeoutError"
) {

    return res.status(503).json({
        error: {
            code: "DATABASE_UNAVAILABLE",
            message:
                "Database temporarily unavailable. Please try again.",
            request_id: req.requestId,
            retryable: true
        }
    });
}

        console.error("Authentication failed", {
            requestId: req.requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to verify authentication.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    authenticateUser
};