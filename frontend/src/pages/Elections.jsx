// frontend/src/pages/Elections.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAllElections } from '../services/api';
import { FaSearch } from 'react-icons/fa';

const Elections = () => {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchElections = async () => {
    setLoading(true);
    try {
      const response = await getAllElections({ search, status: statusFilter, page, limit: 9 });
      setElections(response.data.elections);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, [search, statusFilter, page]);

  const getStatusBadge = (status) => {
    if (status === 'active') return <span className="badge bg-success">Active</span>;
    if (status === 'upcoming') return <span className="badge bg-warning text-dark">Upcoming</span>;
    return <span className="badge bg-secondary">Ended</span>;
  };

  return (
    <div className="container py-4">
      <h2 className="page-title">🗳️ All Elections</h2>

      {/* Search and Filter */}
      <div className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-8">
            <div className="input-group">
              <span className="input-group-text"><FaSearch /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search elections..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="upcoming">Upcoming</option>
              <option value="ended">Ended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Election Cards */}
      {loading ? (
        <div className="text-center p-5"><div className="spinner-border text-primary" /></div>
      ) : elections.length === 0 ? (
        <div className="card p-5 text-center text-muted">
          <h5>No elections found</h5>
          <p>Try changing the search or filter</p>
        </div>
      ) : (
        <div className="row g-3">
          {elections.map(election => (
            <div key={election.id} className="col-md-6 col-lg-4">
              <div className="card p-3 vote-card h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold mb-0">{election.title}</h5>
                  {getStatusBadge(election.status)}
                </div>
                <p className="text-muted small flex-grow-1">{election.description || 'No description'}</p>
                <div className="small text-muted mb-3">
                  <div>📅 Start: {new Date(election.start_date).toLocaleDateString()}</div>
                  <div>📅 End: {new Date(election.end_date).toLocaleDateString()}</div>
                </div>
                <div className="d-flex gap-2">
                  <Link to={`/elections/${election.id}`} className="btn btn-primary btn-sm flex-grow-1">
                    View Details
                  </Link>
                  <Link to={`/results/${election.id}`} className="btn btn-outline-secondary btn-sm">
                    Results
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-4">
          <button
            className="btn btn-outline-primary btn-sm"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >← Previous</button>
          <span className="btn btn-primary btn-sm">{page} / {totalPages}</span>
          <button
            className="btn btn-outline-primary btn-sm"
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
          >Next →</button>
        </div>
      )}
    </div>
  );
};

export default Elections;