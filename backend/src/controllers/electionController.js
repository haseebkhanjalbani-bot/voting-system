// backend/src/controllers/electionController.js
const pool = require('../config/db');

// Get all elections (with optional search and filter)
const getAllElections = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM elections WHERE 1=1';
    const params = [];
    let paramIndex = 1;

    // Add search filter
    if (search) {
      query += ` AND (title ILIKE $${paramIndex} OR description ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    // Add status filter
    if (status) {
      query += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    // Count total for pagination
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM elections WHERE 1=1${search ? ` AND (title ILIKE '%${search}%')` : ''}${status ? ` AND status = '${status}'` : ''}`,
      []
    );
    const total = parseInt(countResult.rows[0].count);

    // Add pagination
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), parseInt(offset));

    const result = await pool.query(query, params);

    res.json({
      elections: result.rows,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get elections error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single election with its candidates
const getElectionById = async (req, res) => {
  try {
    const { id } = req.params;

    const election = await pool.query('SELECT * FROM elections WHERE id = $1', [id]);

    if (election.rows.length === 0) {
      return res.status(404).json({ message: 'Election not found' });
    }

    // Get candidates for this election
    const candidates = await pool.query(
      'SELECT * FROM candidates WHERE election_id = $1',
      [id]
    );

    res.json({
      election: election.rows[0],
      candidates: candidates.rows
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new election (Admin only)
const createElection = async (req, res) => {
  try {
    const { title, description, start_date, end_date } = req.body;

    if (!title || !start_date || !end_date) {
      return res.status(400).json({ message: 'Title, start date, and end date are required' });
    }

    // Determine status based on dates
    const now = new Date();
    const start = new Date(start_date);
    const end = new Date(end_date);

    let status = 'upcoming';
    if (now >= start && now <= end) status = 'active';
    if (now > end) status = 'ended';

    const result = await pool.query(
      `INSERT INTO elections (title, description, start_date, end_date, status, created_by)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [title, description, start_date, end_date, status, req.user.id]
    );

    res.status(201).json({
      message: 'Election created successfully!',
      election: result.rows[0]
    });
  } catch (error) {
    console.error('Create election error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update an election (Admin only)
const updateElection = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, start_date, end_date, status } = req.body;

    const result = await pool.query(
      `UPDATE elections SET title=$1, description=$2, start_date=$3, end_date=$4, status=$5
       WHERE id=$6 RETURNING *`,
      [title, description, start_date, end_date, status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json({ message: 'Election updated!', election: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete an election (Admin only)
const deleteElection = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM elections WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Election not found' });
    }

    res.json({ message: 'Election deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllElections, getElectionById, createElection, updateElection, deleteElection };