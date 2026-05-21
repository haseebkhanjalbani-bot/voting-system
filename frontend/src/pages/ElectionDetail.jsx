// frontend/src/pages/ElectionDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaUser, FaVideo, FaPlayCircle } from 'react-icons/fa';
import { getElectionById, castVote, checkVoteStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ElectionDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [election, setElection] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [myVote, setMyVote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(false);

  // Controls which candidate's video modal is open
  const [playingVideo, setPlayingVideo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const electionRes = await getElectionById(id);
        setElection(electionRes.data.election);
        setCandidates(electionRes.data.candidates);

        if (user) {
          const voteRes = await checkVoteStatus(id);
          setHasVoted(voteRes.data.hasVoted);
          setMyVote(voteRes.data.vote);
        }
      } catch (error) {
        toast.error('Failed to load election');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleVote = async () => {
    if (!selectedCandidate) return toast.warning('Please select a candidate first!');
    if (!user) return toast.error('Please login to vote');

    setVoting(true);
    try {
      await castVote({ election_id: parseInt(id), candidate_id: selectedCandidate });
      toast.success('🎉 Vote cast successfully!');
      setHasVoted(true);
      setCandidates(prev =>
        prev.map(c =>
          c.id === selectedCandidate ? { ...c, vote_count: c.vote_count + 1 } : c
        )
      );
    } catch (error) {
      toast.error(error.response?.data?.message || 'Voting failed');
    } finally {
      setVoting(false);
    }
  };

  if (loading) return (
    <div className="text-center p-5">
      <div className="spinner-border text-primary" />
    </div>
  );

  if (!election) return (
    <div className="container py-4"><p>Election not found.</p></div>
  );

  const getStatusBadge = (status) => {
    if (status === 'active') return <span className="badge bg-success fs-6">🟢 Active</span>;
    if (status === 'upcoming') return <span className="badge bg-warning text-dark fs-6">🟡 Upcoming</span>;
    return <span className="badge bg-secondary fs-6">⚫ Ended</span>;
  };

  const isSelectable = election.status === 'active' && !hasVoted && user;

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>

      {/* ── Election Header ── */}
      <div className="card p-4 mb-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <h2 className="fw-bold">{election.title}</h2>
          {getStatusBadge(election.status)}
        </div>
        <p className="text-muted">{election.description}</p>
        <div className="row g-2 text-muted small">
          <div className="col-md-6">📅 Start: {new Date(election.start_date).toLocaleString()}</div>
          <div className="col-md-6">📅 End: {new Date(election.end_date).toLocaleString()}</div>
        </div>
      </div>

      {/* ── Already Voted Alert ── */}
      {hasVoted && (
        <div className="alert alert-success mb-4">
          ✅ You have already voted in this election!
          {myVote && <> Your vote: <strong>{myVote.candidate_name}</strong></>}
        </div>
      )}

      {/* ── Not Logged In Alert ── */}
      {!user && (
        <div className="alert alert-warning mb-4">
          Please <Link to="/login">login</Link> to vote in this election.
        </div>
      )}

      {/* ── Select Instruction ── */}
      {isSelectable && (
        <div className="alert alert-info mb-3">
          👆 Click on a candidate card to select, then press <strong>Submit My Vote</strong>
        </div>
      )}

      {/* ── Candidates ── */}
      <h4 className="fw-bold mb-3">👥 Candidates</h4>

      {candidates.length === 0 ? (
        <div className="card p-4 text-center text-muted">No candidates added yet.</div>
      ) : (
        <div className="row g-4 mb-4">
          {candidates.map(candidate => {
            const isSelected = selectedCandidate === candidate.id;
            const isMyVotedCandidate = myVote?.candidate_id === candidate.id;

            return (
              <div key={candidate.id} className="col-md-6">
                <div
                  className={`card h-100 overflow-hidden ${
                    isSelected ? 'border-primary border-3' : ''
                  } ${isMyVotedCandidate ? 'border-success border-3' : ''}`}
                  style={{
                    cursor: isSelectable ? 'pointer' : 'default',
                    transition: 'all 0.2s ease',
                    transform: isSelected ? 'translateY(-4px)' : 'none',
                    boxShadow: isSelected ? '0 8px 25px rgba(13,110,253,0.25)' : ''
                  }}
                  onClick={() => { if (isSelectable) setSelectedCandidate(candidate.id); }}
                >

                  {/* ══ Candidate Photo ══ */}
                  <div
                    style={{
                      height: '180px',
                      background: '#f0f2f5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden'
                    }}
                  >
                    {candidate.image_url ? (
                      <img
                        src={candidate.image_url}
                        alt={candidate.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}

                    {/* Default avatar fallback */}
                    <div style={{
                      display: candidate.image_url ? 'none' : 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '100%',
                      height: '100%',
                      color: '#adb5bd'
                    }}>
                      <FaUser size={60} />
                      <span className="mt-2 small">No Photo</span>
                    </div>
                  </div>
                  {/* ══ End Candidate Photo ══ */}

                  <div className="p-3">
                    {/* Name + Selection badge */}
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <h5 className="fw-bold mb-0">{candidate.name}</h5>
                      {isSelected && <span className="badge bg-primary">Selected ✓</span>}
                      {isMyVotedCandidate && <span className="badge bg-success">Your Vote ✓</span>}
                    </div>

                    {/* Description */}
                    <p className="text-muted small mb-3">
                      {candidate.description || 'No description provided'}
                    </p>

                    {/* ══ Speech Video Button ══ */}
                    {candidate.video_url && (
                      <button
                        className="btn btn-outline-danger btn-sm w-100 mb-2"
                        onClick={(e) => {
                          e.stopPropagation(); // prevent card selection when clicking video button
                          setPlayingVideo(candidate);
                        }}
                      >
                        <FaPlayCircle className="me-1" />
                        Watch Speech Video
                      </button>
                    )}

                    {/* No video message */}
                    {!candidate.video_url && (
                      <div className="d-flex align-items-center gap-2 text-muted small mb-2">
                        <FaVideo />
                        <span>No speech video uploaded</span>
                      </div>
                    )}
                    {/* ══ End Speech Video Button ══ */}

                    {/* Vote count for ended elections */}
                    {election.status === 'ended' && (
                      <div className="pt-2 border-top">
                        <span className="text-success fw-bold">🗳️ Votes: {candidate.vote_count}</span>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Vote Submit Button ── */}
      {election.status === 'active' && user && !hasVoted && (
        <button
          className="btn btn-primary btn-lg w-100 py-3 mb-3"
          onClick={handleVote}
          disabled={!selectedCandidate || voting}
        >
          {voting ? (
            <span><span className="spinner-border spinner-border-sm me-2" />Submitting Vote...</span>
          ) : selectedCandidate
            ? `🗳️ Vote for ${candidates.find(c => c.id === selectedCandidate)?.name}`
            : 'Click a Candidate Card to Select'}
        </button>
      )}

      {/* ── Results Link ── */}
      <div className="text-center mt-2">
        <Link to={`/results/${id}`} className="btn btn-outline-secondary">
          📊 View Results
        </Link>
      </div>

      {/* ════════════════════════════════════════
           VIDEO MODAL — opens when Watch Speech clicked
          ════════════════════════════════════════ */}
      {playingVideo && (
        <>
          {/* Dark overlay behind modal */}
          <div
            onClick={() => setPlayingVideo(null)}
            style={{
              position: 'fixed',
              top: 0, left: 0,
              width: '100vw', height: '100vh',
              background: 'rgba(0,0,0,0.75)',
              zIndex: 1050,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
          >
            {/* Modal Box — stop click from bubbling to overlay */}
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#fff',
                borderRadius: '16px',
                width: '100%',
                maxWidth: '700px',
                overflow: 'hidden',
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
              }}
            >
              {/* Modal Header */}
              <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  {/* Candidate mini photo in modal header */}
                  {playingVideo.image_url ? (
                    <img
                      src={playingVideo.image_url}
                      alt={playingVideo.name}
                      style={{
                        width: '40px', height: '40px',
                        borderRadius: '50%', objectFit: 'cover',
                        border: '2px solid #dee2e6'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '40px', height: '40px', borderRadius: '50%',
                      background: '#e9ecef', display: 'flex',
                      alignItems: 'center', justifyContent: 'center'
                    }}>
                      <FaUser size={18} className="text-secondary" />
                    </div>
                  )}
                  <div>
                    <h6 className="mb-0 fw-bold">{playingVideo.name}</h6>
                    <small className="text-muted">Campaign Speech</small>
                  </div>
                </div>
                <button
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => setPlayingVideo(null)}
                >
                  ✕ Close
                </button>
              </div>

              {/* Video Player */}
              <div style={{ background: '#000' }}>
                <video
                  src={playingVideo.video_url}
                  controls
                  autoPlay
                  style={{ width: '100%', maxHeight: '420px', display: 'block' }}
                >
                  Your browser does not support the video player.
                </video>
              </div>

              {/* Modal Footer */}
              <div className="p-3 bg-light">
                <p className="text-muted small mb-0">
                  🎙️ This is the official campaign speech of <strong>{playingVideo.name}</strong>.
                  Watch carefully before casting your vote.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
      {/* ════════════ END VIDEO MODAL ════════════ */}

    </div>
  );
};

export default ElectionDetail;