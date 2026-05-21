// backend/src/routes/candidateRoutes.js
const express = require('express');
const router = express.Router();
const { addCandidate, updateCandidate, deleteCandidate, getCandidatesByElection } = require('../controllers/candidateController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../config/multer');

const uploadFields = upload.fields([
  { name: 'image', maxCount: 1 },
  { name: 'video', maxCount: 1 }
]);

// ← NEW: get all candidates for one election
router.get('/election/:electionId', authMiddleware, adminMiddleware, getCandidatesByElection);

router.post('/', authMiddleware, adminMiddleware, uploadFields, addCandidate);
router.put('/:id', authMiddleware, adminMiddleware, uploadFields, updateCandidate);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCandidate);

module.exports = router;