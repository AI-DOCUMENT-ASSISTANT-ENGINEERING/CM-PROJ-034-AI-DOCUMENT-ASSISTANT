const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

const SALT_ROUNDS = 12;

const EMAIL_PATTERN =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Return safe user information
const publicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
});

// Generate authentication token
const generateToken = (user) => {

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 64) {
        throw new Error("Invalid JWT configuration");
    }

    return jwt.sign(
        {
            tokenVersion: user.tokenVersion
        },
        secret,
        {
            subject: user._id.toString(),
            expiresIn: "1h",
            algorithm: "HS256",
            issuer: "ai-document-assistant",
            audience: "ai-document-assistant-web"
        }
    );
};

// Register a new user
const registerUser = async (req, res) => {

    try {

        const { name, email, password } =
            req.body || {};

        // Validate name
        if (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 80
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_NAME",
                    message:
                        "Name must contain 2 to 80 characters.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        // Validate email
        if (
            typeof email !== "string" ||
            email.trim().length > 254 ||
            !EMAIL_PATTERN.test(email.trim())
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_EMAIL",
                    message: "Enter a valid email address.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        // Validate password
        if (
            typeof password !== "string" ||
            password.length < 12 ||
            !password.trim() ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_PASSWORD",
                    message:
                        "Password must contain at least 12 characters and at most 72 bytes.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        const normalizedEmail =
            email.trim().toLowerCase();

        // Check existing account
        const existingUser = await User.exists({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                error: {
                    code: "EMAIL_ALREADY_REGISTERED",
                    message:
                        "An account already exists with this email.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        // Hash password before storing
        const passwordHash = await bcrypt.hash(
            password,
            SALT_ROUNDS
        );

        // Save user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            passwordHash
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            user: publicUser(user)
        });

    } catch (error) {

        // Handle simultaneous duplicate registrations
        if (error.code === 11000) {
            return res.status(409).json({
                error: {
                    code: "EMAIL_ALREADY_REGISTERED",
                    message:
                        "An account already exists with this email.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        console.error("Registration failed", {
            requestId: req.requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to register user.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }
};

// Login existing user
const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            email.length > 254 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                error: {
                    code: "INVALID_INPUT",
                    message:
                        "Valid email and password are required.",
                    request_id: req.requestId,
                    retryable: false
                }
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+passwordHash");

        // Generic login failure response
        const invalidCredentials = () =>
            res.status(401).json({
                error: {
                    code: "INVALID_CREDENTIALS",
                    message: "Invalid email or password.",
                    request_id: req.requestId,
                    retryable: false
                }
            });

        if (!user || !user.isActive) {
            return invalidCredentials();
        }

        // Compare password against stored hash
        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return invalidCredentials();
        }

        const token = generateToken(user);

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            token,
            expiresIn: 3600,
            user: publicUser(user)
        });

    } catch (error) {

        console.error("Login failed", {
            requestId: req.requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to login.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }
};

// Retrieve authenticated user profile
const getProfile = async (req, res) => {

    return res.status(200).json({
        success: true,

        user: {
            id: req.user.id,
            name: req.user.name,
            email: req.user.email,
            createdAt: req.user.createdAt
        }
    });
};

// Logout and invalidate existing tokens
const logoutUser = async (req, res) => {

    try {

        await User.updateOne(
            {
                _id: req.user.id,
                tokenVersion: req.user.tokenVersion
            },
            {
                $inc: {
                    tokenVersion: 1
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "Logout successful."
        });

    } catch (error) {

        console.error("Logout failed", {
            requestId: req.requestId,
            errorType: error.name
        });

        return res.status(500).json({
            error: {
                code: "INTERNAL_ERROR",
                message: "Unable to logout.",
                request_id: req.requestId,
                retryable: true
            }
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getProfile,
    logoutUser
};