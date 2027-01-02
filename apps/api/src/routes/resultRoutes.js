const express = require("express");

const {
    authenticateUser
} = require("../middleware/authMiddleware");

const {
    getResultById
} = require("../controllers/resultController");

const router = express.Router();

// Protect all result endpoints
router.use(authenticateUser);

// Retrieve individual AI result
router.get("/:id", getResultById);

module.exports = router;