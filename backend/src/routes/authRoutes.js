// backend/src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { register, login, getProfile } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes (no login required)
router.post('/register', register);
router.post('/login', login);

// Protected route (login required)
router.get('/profile', authMiddleware, getProfile);

module.exports = router;