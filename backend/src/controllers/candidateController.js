// backend/src/controllers/candidateController.js
const pool = require('../config/db');

const buildFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
};

// ← NEW: Get all candidates for a specific election
const getCandidatesByElection = async (req, res) => {
  try {
    const { electionId } = req.params;
    const result = await pool.query(
      'SELECT * FROM candidates WHERE election_id = $1 ORDER BY created_at ASC',
      [electionId]
    );
    res.json({ candidates: result.rows });
  } catch (error) {
    console.error('Get candidates error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add candidate
const addCandidate = async (req, res) => {
  try {
    const { name, description, election_id } = req.body;

    if (!name || !election_id) {
      return res.status(400).json({ message: 'Name and election ID are required' });
    }

    let image_url = null;
    let video_url = null;

    if (req.files && req.files['image'] && req.files['image'][0]) {
      image_url = buildFileUrl(req, req.files['image'][0].filename);
    }
    if (req.files && req.files['video'] && req.files['video'][0]) {
      video_url = buildFileUrl(req, req.files['video'][0].filename);
    }

    const result = await pool.query(
      `INSERT INTO candidates (name, description, election_id, image_url, video_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description, election_id, image_url, video_url]
    );

    res.status(201).json({
      message: 'Candidate added successfully!',
      candidate: result.rows[0]
    });
  } catch (error) {
    console.error('Add candidate error:', error);
    res.status(500).json({ message: 'Server error while adding candidate' });
  }
};

// Update candidate
const updateCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, existing_image, existing_video } = req.body;

    let image_url = existing_image || null;
    let video_url = existing_video || null;

    if (req.files && req.files['image'] && req.files['image'][0]) {
      image_url = buildFileUrl(req, req.files['image'][0].filename);
    }
    if (req.files && req.files['video'] && req.files['video'][0]) {
      video_url = buildFileUrl(req, req.files['video'][0].filename);
    }

    const result = await pool.query(
      `UPDATE candidates SET name=$1, description=$2, image_url=$3, video_url=$4
       WHERE id=$5 RETURNING *`,
      [name, description, image_url, video_url, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.json({ message: 'Candidate updated!', candidate: result.rows[0] });
  } catch (error) {
    console.error('Update candidate error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete candidate
const deleteCandidate = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM candidates WHERE id = $1', [id]);
    res.json({ message: 'Candidate deleted!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getCandidatesByElection, addCandidate, updateCandidate, deleteCandidate };