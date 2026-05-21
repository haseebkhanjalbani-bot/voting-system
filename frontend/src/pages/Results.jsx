// frontend/src/pages/Results.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getResults } from '../services/api';

const Results = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getResults(id);
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <div className="text-center p-5"><div className="spinner-border text-primary" /></div>;
  if (!data) return <div className="container py-4">Results not found.</div>;

  const winner = data.results[0];

  return (
    <div className="container py-4" style={{ maxWidth: '700px' }}>
      <h2 className="page-title">📊 Election Results</h2>

      <div className="card p-4 mb-4">
        <h4 className="fw-bold">{data.election?.title}</h4>
        <p className="text-muted">Total Votes Cast: <strong>{data.totalVotes}</strong></p>
      </div>

      {data.totalVotes > 0 && winner && data.election?.status === 'ended' && (
        <div className="alert alert-success mb-4">
          🏆 <strong>Winner: {winner.name}</strong> with {winner.vote_count} votes ({winner.percentage}%)
        </div>
      )}

      <div className="card p-4">
        {data.results.map((candidate, index) => (
          <div key={candidate.id} className="mb-4">
            <div className="d-flex justify-content-between mb-1">
              <span className="fw-semibold">
                {index === 0 && data.totalVotes > 0 && '🥇 '}{candidate.name}
              </span>
              <span className="text-muted">{candidate.vote_count} votes ({candidate.percentage}%)</span>
            </div>
            <div className="progress">
              <div
                className={`progress-bar ${index === 0 ? 'bg-success' : 'bg-primary'}`}
                style={{ width: `${candidate.percentage}%` }}
              />
            </div>
          </div>
        ))}

        {data.totalVotes === 0 && (
          <p className="text-center text-muted py-3">No votes have been cast yet.</p>
        )}
      </div>

      <div className="text-center mt-3">
        <Link to={`/elections/${id}`} className="btn btn-outline-primary">← Back to Election</Link>
      </div>
    </div>
  );
};

export default Results;