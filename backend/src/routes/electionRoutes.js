// backend/src/routes/electionRoutes.js
const express = require('express');
const router = express.Router();
const {
  getAllElections, getElectionById,
  createElection, updateElection, deleteElection
} = require('../controllers/electionController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// Public: anyone can view elections
router.get('/', getAllElections);
router.get('/:id', getElectionById);

// Admin only: create, update, delete
router.post('/', authMiddleware, adminMiddleware, createElection);
router.put('/:id', authMiddleware, adminMiddleware, updateElection);
router.delete('/:id', authMiddleware, adminMiddleware, deleteElection);

module.exports = router;