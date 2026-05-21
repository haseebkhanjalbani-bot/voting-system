// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllElections } from '../services/api';
import { FaVoteYea, FaClipboardList, FaCheckCircle } from 'react-icons/fa';

const Dashboard = () => {
  const { user } = useAuth();
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, ended: 0 });

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await getAllElections();
        const data = response.data.elections;
        setElections(data);
        setStats({
          total: data.length,
          active: data.filter(e => e.status === 'active').length,
          ended: data.filter(e => e.status === 'ended').length
        });
      } catch (error) {
        console.error('Error fetching elections:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  if (loading) return (
    <div className="text-center p-5">
      <div className="spinner-border text-primary" />
      <p className="mt-2">Loading dashboard...</p>
    </div>
  );

  return (
    <div className="container py-4">
      {/* Welcome */}
      <div className="card p-4 mb-4" style={{ background: 'linear-gradient(135deg, #0d6efd, #0a58ca)', color: 'white' }}>
        <h2 className="fw-bold mb-1">Welcome back, {user?.name}! 👋</h2>
        <p className="mb-0 opacity-75">Here's what's happening in the voting platform</p>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <FaClipboardList size={32} className="text-primary mx-auto mb-2" />
            <h3 className="fw-bold">{stats.total}</h3>
            <p className="text-muted mb-0">Total Elections</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <FaVoteYea size={32} className="text-success mx-auto mb-2" />
            <h3 className="fw-bold text-success">{stats.active}</h3>
            <p className="text-muted mb-0">Active Now</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3 text-center">
            <FaCheckCircle size={32} className="text-secondary mx-auto mb-2" />
            <h3 className="fw-bold text-secondary">{stats.ended}</h3>
            <p className="text-muted mb-0">Completed</p>
          </div>
        </div>
      </div>

      {/* Active Elections */}
      <h4 className="page-title">🔴 Active Elections</h4>
      <div className="row g-3">
        {elections.filter(e => e.status === 'active').length === 0 ? (
          <div className="col-12">
            <div className="card p-4 text-center text-muted">
              No active elections right now. Check back later!
            </div>
          </div>
        ) : (
          elections.filter(e => e.status === 'active').map(election => (
            <div key={election.id} className="col-md-6 col-lg-4">
              <div className="card p-3 vote-card h-100">
                <span className="badge bg-success mb-2" style={{ width: 'fit-content' }}>ACTIVE</span>
                <h5 className="fw-bold">{election.title}</h5>
                <p className="text-muted small">{election.description}</p>
                <p className="small text-muted">
                  Ends: {new Date(election.end_date).toLocaleDateString()}
                </p>
                <Link to={`/elections/${election.id}`} className="btn btn-primary btn-sm mt-auto">
                  Vote Now →
                </Link>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="text-center mt-4">
        <Link to="/elections" className="btn btn-outline-primary">View All Elections</Link>
      </div>
    </div>
  );
};

export default Dashboard;