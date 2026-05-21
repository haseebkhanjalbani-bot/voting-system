const express = require('express');
const router = express.Router();
const { castVote, checkVoteStatus, getResults, getAllVotes } = require('../controllers/voteController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.post('/', authMiddleware, castVote);
router.get('/status/:electionId', authMiddleware, checkVoteStatus);
router.get('/results/:electionId', getResults);
router.get('/all', authMiddleware, adminMiddleware, getAllVotes);

module.exports = router;