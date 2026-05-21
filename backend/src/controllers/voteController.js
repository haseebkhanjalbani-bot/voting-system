// backend/src/controllers/voteController.js
const pool = require('../config/db');

// Cast a vote
const castVote = async (req, res) => {
  try {
    const { election_id, candidate_id } = req.body;
    const user_id = req.user.id;

    // Check if election exists and is active
    const election = await pool.query('SELECT * FROM elections WHERE id = $1', [election_id]);

    if (election.rows.length === 0) {
      return res.status(404).json({ message: 'Election not found' });
    }

    if (election.rows[0].status !== 'active') {
      return res.status(400).json({ message: 'This election is not currently active' });
    }

    // Check if user already voted in this election
    const existingVote = await pool.query(
      'SELECT * FROM votes WHERE user_id = $1 AND election_id = $2',
      [user_id, election_id]
    );

    if (existingVote.rows.length > 0) {
      return res.status(400).json({ message: 'You have already voted in this election!' });
    }

    // Check if candidate belongs to this election
    const candidate = await pool.query(
      'SELECT * FROM candidates WHERE id = $1 AND election_id = $2',
      [candidate_id, election_id]
    );

    if (candidate.rows.length === 0) {
      return res.status(404).json({ message: 'Candidate not found in this election' });
    }

    // Record the vote
    await pool.query(
      'INSERT INTO votes (user_id, election_id, candidate_id) VALUES ($1, $2, $3)',
      [user_id, election_id, candidate_id]
    );

    // Increase candidate vote count
    await pool.query(
      'UPDATE candidates SET vote_count = vote_count + 1 WHERE id = $1',
      [candidate_id]
    );

    res.status(201).json({ message: '✅ Vote cast successfully!' });
  } catch (error) {
    console.error('Vote error:', error);
    res.status(500).json({ message: 'Server error while casting vote' });
  }
};

// Check if user has voted in an election
const checkVoteStatus = async (req, res) => {
  try {
    const { electionId } = req.params;
    const user_id = req.user.id;

    const result = await pool.query(
      `SELECT v.*, c.name as candidate_name
       FROM votes v
       JOIN candidates c ON v.candidate_id = c.id
       WHERE v.user_id = $1 AND v.election_id = $2`,
      [user_id, electionId]
    );

    if (result.rows.length === 0) {
      return res.json({ hasVoted: false });
    }

    res.json({ hasVoted: true, vote: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Get results for an election
const getResults = async (req, res) => {
  try {
    const { electionId } = req.params;

    const election = await pool.query('SELECT * FROM elections WHERE id = $1', [electionId]);

    const candidates = await pool.query(
      'SELECT * FROM candidates WHERE election_id = $1 ORDER BY vote_count DESC',
      [electionId]
    );

    const totalVotes = candidates.rows.reduce((sum, c) => sum + c.vote_count, 0);

    const resultsWithPercentage = candidates.rows.map(c => ({
      ...c,
      percentage: totalVotes > 0 ? ((c.vote_count / totalVotes) * 100).toFixed(1) : 0
    }));

    res.json({
      election: election.rows[0],
      results: resultsWithPercentage,
      totalVotes
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Admin: Get all votes (for management)
const getAllVotes = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.id, u.name as voter_name, e.title as election_title, 
              c.name as candidate_name, v.voted_at
       FROM votes v
       JOIN users u ON v.user_id = u.id
       JOIN elections e ON v.election_id = e.id
       JOIN candidates c ON v.candidate_id = c.id
       ORDER BY v.voted_at DESC`
    );

    res.json({ votes: result.rows });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { castVote, checkVoteStatus, getResults, getAllVotes };