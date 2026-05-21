// frontend/src/pages/AdminDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { FaImage, FaUser, FaVideo, FaTimesCircle, FaEdit, FaTrash, FaUsers } from 'react-icons/fa';
import {
  getAllElections,
  createElection, updateElection, deleteElection,
  addCandidate, updateCandidate, deleteCandidate,
  getCandidatesByElection,
} from '../services/api';

/* ─────────────────────────────────────────────────────────
   Small helper: status badge
───────────────────────────────────────────────────────── */
const StatusBadge = ({ status }) => {
  const map = {
    active:   { cls: 'bg-success',              label: 'Active'   },
    upcoming: { cls: 'bg-warning text-dark',     label: 'Upcoming' },
    ended:    { cls: 'bg-secondary',             label: 'Ended'    },
  };
  const { cls, label } = map[status] || map.ended;
  return <span className={`badge ${cls}`}>{label}</span>;
};

/* ─────────────────────────────────────────────────────────
   Main component
───────────────────────────────────────────────────────── */
const AdminDashboard = () => {
  // ── Elections state ──────────────────────────────────
  const [elections,       setElections]       = useState([]);
  const [loadingElections,setLoadingElections] = useState(true);
  const [showElectionForm,setShowElectionForm] = useState(false);
  const [editingElection, setEditingElection]  = useState(null); // null = creating
  const defaultElectionForm = { title: '', description: '', start_date: '', end_date: '', status: 'upcoming' };
  const [electionForm,    setElectionForm]    = useState(defaultElectionForm);
  const [savingElection,  setSavingElection]  = useState(false);

  // ── Candidates state ─────────────────────────────────
  const [selectedElection,  setSelectedElection]  = useState(null);
  const [candidates,        setCandidates]         = useState([]);
  const [loadingCandidates, setLoadingCandidates]  = useState(false);

  // Add-candidate form
  const [candidateName, setCandidateName] = useState('');
  const [candidateDesc, setCandidateDesc] = useState('');
  const [candidateImage,setCandidateImage] = useState(null);
  const [imagePreview,  setImagePreview]   = useState(null);
  const [candidateVideo,setCandidateVideo] = useState(null);
  const [videoPreview,  setVideoPreview]   = useState(null);
  const [videoName,     setVideoName]      = useState('');
  const [addingCandidate,setAddingCandidate]= useState(false);

  // Edit-candidate state
  const [editingCandidate,  setEditingCandidate]   = useState(null); // holds full candidate object
  const [editName,          setEditName]            = useState('');
  const [editDesc,          setEditDesc]            = useState('');
  const [editImage,         setEditImage]           = useState(null);
  const [editImagePreview,  setEditImagePreview]    = useState(null);
  const [editVideo,         setEditVideo]           = useState(null);
  const [editVideoPreview,  setEditVideoPreview]    = useState(null);
  const [editVideoName,     setEditVideoName]       = useState('');
  const [savingCandidate,   setSavingCandidate]     = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState('elections');

  // ── Fetch elections ───────────────────────────────────
  const fetchElections = useCallback(async () => {
    try {
      const res = await getAllElections({ limit: 100 });
      setElections(res.data.elections);
    } catch {
      toast.error('Failed to load elections');
    } finally {
      setLoadingElections(false);
    }
  }, []);

  useEffect(() => { fetchElections(); }, [fetchElections]);

  // ── Fetch candidates for selected election ────────────
  const fetchCandidates = useCallback(async (electionId) => {
    setLoadingCandidates(true);
    try {
      const res = await getCandidatesByElection(electionId);
      setCandidates(res.data.candidates);
    } catch {
      toast.error('Failed to load candidates');
    } finally {
      setLoadingCandidates(false);
    }
  }, []);

  // Re-fetch when selection changes
  useEffect(() => {
    if (selectedElection) fetchCandidates(selectedElection.id);
    else setCandidates([]);
  }, [selectedElection, fetchCandidates]);

  // ── Image/video helpers ───────────────────────────────
  const handleImageChange = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Image must be < 2MB');
    if (isEdit) { setEditImage(file);        setEditImagePreview(URL.createObjectURL(file)); }
    else        { setCandidateImage(file);   setImagePreview(URL.createObjectURL(file)); }
  };

  const handleVideoChange = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) return toast.error('Video must be < 50MB');
    const ok = ['video/mp4','video/webm','video/ogg','video/quicktime'];
    if (!ok.includes(file.type)) return toast.error('Only MP4/WEBM/MOV allowed');
    if (isEdit) {
      setEditVideo(file); setEditVideoPreview(URL.createObjectURL(file)); setEditVideoName(file.name);
    } else {
      setCandidateVideo(file); setVideoPreview(URL.createObjectURL(file)); setVideoName(file.name);
    }
  };

  const resetAddForm = () => {
    setCandidateName(''); setCandidateDesc('');
    setCandidateImage(null); setImagePreview(null);
    setCandidateVideo(null); setVideoPreview(null); setVideoName('');
  };

  const resetEditForm = () => {
    setEditingCandidate(null);
    setEditName(''); setEditDesc('');
    setEditImage(null); setEditImagePreview(null);
    setEditVideo(null); setEditVideoPreview(null); setEditVideoName('');
  };

  // ── Open edit form for a candidate ───────────────────
  const openEditCandidate = (candidate) => {
    setEditingCandidate(candidate);
    setEditName(candidate.name);
    setEditDesc(candidate.description || '');
    setEditImagePreview(candidate.image_url || null);
    setEditVideoPreview(candidate.video_url || null);
    setEditVideoName(candidate.video_url ? 'Existing video' : '');
    // scroll to top of the panel
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Add candidate ─────────────────────────────────────
  const handleAddCandidate = async (e) => {
    e.preventDefault();
    if (!selectedElection) return;
    if (!candidateName.trim()) return toast.error('Candidate name is required');

    setAddingCandidate(true);
    try {
      const fd = new FormData();
      fd.append('name',        candidateName);
      fd.append('description', candidateDesc);
      fd.append('election_id', selectedElection.id);
      if (candidateImage) fd.append('image', candidateImage);
      if (candidateVideo) fd.append('video', candidateVideo);

      await addCandidate(fd);
      toast.success('✅ Candidate added!');
      resetAddForm();
      fetchCandidates(selectedElection.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add candidate');
    } finally {
      setAddingCandidate(false);
    }
  };

  // ── Save edited candidate ─────────────────────────────
  const handleSaveEditCandidate = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return toast.error('Name is required');

    setSavingCandidate(true);
    try {
      const fd = new FormData();
      fd.append('name',           editName);
      fd.append('description',    editDesc);
      fd.append('existing_image', editingCandidate.image_url || '');
      fd.append('existing_video', editingCandidate.video_url || '');
      if (editImage) fd.append('image', editImage);
      if (editVideo) fd.append('video', editVideo);

      await updateCandidate(editingCandidate.id, fd);
      toast.success('✅ Candidate updated!');
      resetEditForm();
      fetchCandidates(selectedElection.id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update candidate');
    } finally {
      setSavingCandidate(false);
    }
  };

  // ── Delete candidate ──────────────────────────────────
  const handleDeleteCandidate = async (candidateId, candidateName) => {
    if (!window.confirm(`Delete candidate "${candidateName}"? This cannot be undone.`)) return;
    try {
      await deleteCandidate(candidateId);
      toast.success('Candidate deleted!');
      // if we were editing this candidate, close the form
      if (editingCandidate?.id === candidateId) resetEditForm();
      fetchCandidates(selectedElection.id);
    } catch {
      toast.error('Failed to delete candidate');
    }
  };

  // ── Election form handlers ────────────────────────────
  const handleSaveElection = async (e) => {
    e.preventDefault();
    setSavingElection(true);
    try {
      if (editingElection) {
        await updateElection(editingElection.id, electionForm);
        toast.success('Election updated!');
      } else {
        await createElection(electionForm);
        toast.success('Election created!');
      }
      setShowElectionForm(false);
      setEditingElection(null);
      setElectionForm(defaultElectionForm);
      fetchElections();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save election');
    } finally {
      setSavingElection(false);
    }
  };

  const openEditElection = (election) => {
    setEditingElection(election);
    setElectionForm({
      title:       election.title,
      description: election.description || '',
      start_date:  election.start_date?.slice(0, 16),
      end_date:    election.end_date?.slice(0, 16),
      status:      election.status,
    });
    setShowElectionForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteElection = async (id) => {
    if (!window.confirm('Delete this election? All candidates and votes will be removed.')) return;
    try {
      await deleteElection(id);
      toast.success('Election deleted!');
      if (selectedElection?.id === id) { setSelectedElection(null); setCandidates([]); }
      fetchElections();
    } catch {
      toast.error('Failed to delete election');
    }
  };

  // ── Stats ─────────────────────────────────────────────
  const stats = {
    total:    elections.length,
    active:   elections.filter(e => e.status === 'active').length,
    upcoming: elections.filter(e => e.status === 'upcoming').length,
    ended:    elections.filter(e => e.status === 'ended').length,
  };

  // ─────────────────────────────────────────────────────
  //  Render
  // ─────────────────────────────────────────────────────
  if (loadingElections) return (
    <div className="text-center p-5">
      <div className="spinner-border text-primary" />
      <p className="mt-2 text-muted">Loading admin panel...</p>
    </div>
  );

  return (
    <div className="container-fluid py-4 px-3 px-md-4">
      <h2 className="page-title">⚙️ Admin Dashboard</h2>

      {/* ── Stats ── */}
      <div className="row g-3 mb-4">
        {[
          { label: 'Total Elections', value: stats.total,    color: 'primary'   },
          { label: 'Active',          value: stats.active,   color: 'success'   },
          { label: 'Upcoming',        value: stats.upcoming, color: 'warning'   },
          { label: 'Ended',           value: stats.ended,    color: 'secondary' },
        ].map(s => (
          <div key={s.label} className="col-6 col-md-3">
            <div className={`card p-3 text-center border-start border-${s.color} border-4`}>
              <h3 className={`fw-bold text-${s.color}`}>{s.value}</h3>
              <p className="mb-0 text-muted small">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'elections' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('elections')}
          >
            🗳️ Elections
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'candidates' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('candidates')}
          >
            👥 Candidates
          </button>
        </li>
      </ul>

      {/* ══════════════ ELECTIONS TAB ══════════════ */}
      {activeTab === 'elections' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0 fw-bold">Manage Elections</h5>
            <button
              className="btn btn-primary"
              onClick={() => {
                setShowElectionForm(true);
                setEditingElection(null);
                setElectionForm(defaultElectionForm);
              }}
            >
              + Create Election
            </button>
          </div>

          {/* Election create/edit form */}
          {showElectionForm && (
            <div className="card p-4 mb-4 border-primary border-2">
              <h5 className="fw-bold mb-3">
                {editingElection ? '✏️ Edit Election' : '➕ Create New Election'}
              </h5>
              <form onSubmit={handleSaveElection}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label fw-semibold">Title *</label>
                    <input
                      type="text" className="form-control"
                      value={electionForm.title}
                      onChange={e => setElectionForm({ ...electionForm, title: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-semibold">Description</label>
                    <textarea
                      className="form-control" rows="2"
                      value={electionForm.description}
                      onChange={e => setElectionForm({ ...electionForm, description: e.target.value })}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">Start Date *</label>
                    <input
                      type="datetime-local" className="form-control"
                      value={electionForm.start_date}
                      onChange={e => setElectionForm({ ...electionForm, start_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">End Date *</label>
                    <input
                      type="datetime-local" className="form-control"
                      value={electionForm.end_date}
                      onChange={e => setElectionForm({ ...electionForm, end_date: e.target.value })}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">Status</label>
                    <select
                      className="form-select"
                      value={electionForm.status}
                      onChange={e => setElectionForm({ ...electionForm, status: e.target.value })}
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="active">Active</option>
                      <option value="ended">Ended</option>
                    </select>
                  </div>
                </div>
                <div className="mt-3 d-flex gap-2">
                  <button type="submit" className="btn btn-success" disabled={savingElection}>
                    {savingElection
                      ? <span><span className="spinner-border spinner-border-sm me-1" />Saving...</span>
                      : editingElection ? '✅ Update Election' : '✅ Create Election'}
                  </button>
                  <button
                    type="button" className="btn btn-outline-secondary"
                    onClick={() => { setShowElectionForm(false); setEditingElection(null); }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Elections table */}
          <div className="card">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {elections.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted py-4">
                        No elections yet. Click "Create Election" above.
                      </td>
                    </tr>
                  ) : elections.map((election, idx) => (
                    <tr key={election.id}>
                      <td className="text-muted small">{idx + 1}</td>
                      <td className="fw-semibold">{election.title}</td>
                      <td><StatusBadge status={election.status} /></td>
                      <td className="small">{new Date(election.start_date).toLocaleDateString()}</td>
                      <td className="small">{new Date(election.end_date).toLocaleDateString()}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                            onClick={() => openEditElection(election)}
                          >
                            <FaEdit size={12} /> Edit
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                            onClick={() => handleDeleteElection(election.id)}
                          >
                            <FaTrash size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ CANDIDATES TAB ══════════════ */}
      {activeTab === 'candidates' && (
        <div className="row g-4">

          {/* ── Left: Election selector ── */}
          <div className="col-md-4 col-lg-3">
            <div className="card p-3">
              <h6 className="fw-bold mb-3">📋 Select Election</h6>
              {elections.length === 0 ? (
                <p className="text-muted small">No elections. Create one first.</p>
              ) : elections.map(election => (
                <button
                  key={election.id}
                  className={`btn btn-sm w-100 mb-2 text-start d-flex justify-content-between align-items-center ${
                    selectedElection?.id === election.id ? 'btn-primary' : 'btn-outline-secondary'
                  }`}
                  onClick={() => { setSelectedElection(election); resetEditForm(); resetAddForm(); }}
                >
                  <span
                    style={{
                      overflow: 'hidden', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap', maxWidth: '140px'
                    }}
                  >
                    {election.title}
                  </span>
                  <StatusBadge status={election.status} />
                </button>
              ))}
            </div>
          </div>

          {/* ── Right: Candidate management ── */}
          <div className="col-md-8 col-lg-9">
            {!selectedElection ? (
              <div className="card p-5 text-center text-muted">
                <FaUsers size={44} className="mb-3 mx-auto opacity-25" />
                <p className="mb-0">👈 Select an election to manage its candidates</p>
              </div>
            ) : (
              <>
                {/* ── EDIT CANDIDATE FORM (shown when editing) ── */}
                {editingCandidate && (
                  <div className="card p-4 mb-4 border-warning border-2">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h6 className="fw-bold mb-0">
                        ✏️ Editing: <span className="text-warning">{editingCandidate.name}</span>
                      </h6>
                      <button
                        className="btn btn-sm btn-outline-secondary"
                        onClick={resetEditForm}
                      >
                        ✕ Cancel
                      </button>
                    </div>

                    <form onSubmit={handleSaveEditCandidate}>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Name *</label>
                        <input
                          type="text" className="form-control"
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Description</label>
                        <textarea
                          className="form-control" rows="2"
                          value={editDesc}
                          onChange={e => setEditDesc(e.target.value)}
                        />
                      </div>

                      {/* Edit photo */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <FaImage className="me-1 text-primary" />
                          Photo
                          <span className="text-muted fw-normal ms-1" style={{ fontSize: '0.78rem' }}>
                            (leave empty to keep current)
                          </span>
                        </label>
                        <input
                          type="file" className="form-control"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={e => handleImageChange(e, true)}
                        />
                        {editImagePreview && (
                          <div className="mt-2 d-flex align-items-center gap-3">
                            <img
                              src={editImagePreview} alt="preview"
                              style={{
                                width: '64px', height: '64px',
                                objectFit: 'cover', borderRadius: '50%',
                                border: '3px solid #ffc107'
                              }}
                            />
                            <div>
                              <p className="mb-1 small text-muted">Current / new photo</p>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => { setEditImage(null); setEditImagePreview(null); }}
                              >
                                <FaTimesCircle className="me-1" />Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Edit video */}
                      <div className="mb-4">
                        <label className="form-label fw-semibold">
                          <FaVideo className="me-1 text-danger" />
                          Speech Video
                          <span className="text-muted fw-normal ms-1" style={{ fontSize: '0.78rem' }}>
                            (leave empty to keep current)
                          </span>
                        </label>
                        <input
                          type="file" className="form-control"
                          accept="video/mp4,video/webm,video/ogg,video/quicktime"
                          onChange={e => handleVideoChange(e, true)}
                        />
                        {editVideoPreview && (
                          <div className="mt-2">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <p className="mb-0 small text-muted">{editVideoName}</p>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => {
                                  setEditVideo(null);
                                  setEditVideoPreview(null);
                                  setEditVideoName('');
                                }}
                              >
                                <FaTimesCircle className="me-1" />Remove
                              </button>
                            </div>
                            {editVideo && (
                              <video
                                src={editVideoPreview} controls
                                style={{
                                  width: '100%', maxHeight: '160px',
                                  borderRadius: '8px', background: '#000'
                                }}
                              />
                            )}
                            {!editVideo && (
                              <p className="small text-success mb-0">✅ Video already uploaded</p>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="submit" className="btn btn-warning w-100 fw-semibold"
                        disabled={savingCandidate}
                      >
                        {savingCandidate
                          ? <span><span className="spinner-border spinner-border-sm me-2" />Saving...</span>
                          : '✅ Save Changes'}
                      </button>
                    </form>
                  </div>
                )}

                {/* ── ADD CANDIDATE FORM ── */}
                {!editingCandidate && (
                  <div className="card p-4 mb-4 border-success border-2">
                    <h6 className="fw-bold mb-3">
                      ➕ Add Candidate to:{' '}
                      <span className="text-primary">{selectedElection.title}</span>
                    </h6>

                    <form onSubmit={handleAddCandidate}>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Name *</label>
                        <input
                          type="text" className="form-control"
                          placeholder="Enter candidate full name"
                          value={candidateName}
                          onChange={e => setCandidateName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label fw-semibold">Description</label>
                        <textarea
                          className="form-control" rows="2"
                          placeholder="Short bio or party name (optional)"
                          value={candidateDesc}
                          onChange={e => setCandidateDesc(e.target.value)}
                        />
                      </div>

                      {/* Photo upload */}
                      <div className="mb-3">
                        <label className="form-label fw-semibold">
                          <FaImage className="me-1 text-primary" />
                          Photo
                          <span className="text-muted fw-normal ms-1" style={{ fontSize: '0.78rem' }}>
                            (JPG/PNG/WEBP, max 2MB)
                          </span>
                        </label>
                        <input
                          type="file" className="form-control"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={e => handleImageChange(e, false)}
                        />
                        {imagePreview && (
                          <div className="mt-2 d-flex align-items-center gap-3">
                            <img
                              src={imagePreview} alt="preview"
                              style={{
                                width: '64px', height: '64px',
                                objectFit: 'cover', borderRadius: '50%',
                                border: '3px solid #0d6efd'
                              }}
                            />
                            <div>
                              <p className="mb-1 small text-success fw-semibold">✅ Photo selected</p>
                              <p className="mb-1 small text-muted">{candidateImage?.name}</p>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => { setCandidateImage(null); setImagePreview(null); }}
                              >
                                <FaTimesCircle className="me-1" />Remove
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Video upload */}
                      <div className="mb-4">
                        <label className="form-label fw-semibold">
                          <FaVideo className="me-1 text-danger" />
                          Speech Video
                          <span className="text-muted fw-normal ms-1" style={{ fontSize: '0.78rem' }}>
                            (MP4/WEBM/MOV, max 50MB)
                          </span>
                        </label>
                        <input
                          type="file" className="form-control"
                          accept="video/mp4,video/webm,video/ogg,video/quicktime"
                          onChange={e => handleVideoChange(e, false)}
                        />
                        {videoPreview && (
                          <div className="mt-2">
                            <div className="d-flex justify-content-between align-items-center mb-1">
                              <p className="mb-0 small text-success fw-semibold">✅ {videoName}</p>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => {
                                  setCandidateVideo(null);
                                  setVideoPreview(null);
                                  setVideoName('');
                                }}
                              >
                                <FaTimesCircle className="me-1" />Remove
                              </button>
                            </div>
                            <video
                              src={videoPreview} controls
                              style={{
                                width: '100%', maxHeight: '160px',
                                borderRadius: '8px', background: '#000'
                              }}
                            />
                          </div>
                        )}
                      </div>

                      <button
                        type="submit" className="btn btn-success w-100 fw-semibold"
                        disabled={addingCandidate}
                      >
                        {addingCandidate
                          ? <span><span className="spinner-border spinner-border-sm me-2" />Uploading...</span>
                          : '✅ Add Candidate'}
                      </button>
                    </form>
                  </div>
                )}

                {/* ══ CANDIDATES LIST ══ */}
                <div className="card">
                  <div className="card-header d-flex justify-content-between align-items-center bg-white">
                    <h6 className="mb-0 fw-bold">
                      <FaUsers className="me-2 text-primary" />
                      Candidates in "{selectedElection.title}"
                      <span className="badge bg-primary ms-2">{candidates.length}</span>
                    </h6>
                  </div>

                  {loadingCandidates ? (
                    <div className="text-center p-4">
                      <div className="spinner-border spinner-border-sm text-primary" />
                      <p className="mt-2 small text-muted">Loading candidates...</p>
                    </div>
                  ) : candidates.length === 0 ? (
                    <div className="p-4 text-center text-muted">
                      <FaUser size={32} className="mb-2 opacity-25" />
                      <p className="mb-0">No candidates yet. Add one above!</p>
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th style={{ width: '56px' }}>Photo</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th style={{ width: '80px' }}>Video</th>
                            <th style={{ width: '140px' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {candidates.map(candidate => (
                            <tr
                              key={candidate.id}
                              style={{
                                background: editingCandidate?.id === candidate.id
                                  ? '#fffbeb' : 'transparent'
                              }}
                            >
                              {/* Photo cell */}
                              <td>
                                {candidate.image_url ? (
                                  <img
                                    src={candidate.image_url}
                                    alt={candidate.name}
                                    style={{
                                      width: '44px', height: '44px',
                                      objectFit: 'cover', borderRadius: '50%',
                                      border: '2px solid #dee2e6'
                                    }}
                                    onError={e => { e.target.style.display = 'none'; }}
                                  />
                                ) : (
                                  <div style={{
                                    width: '44px', height: '44px', borderRadius: '50%',
                                    background: '#e9ecef', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center'
                                  }}>
                                    <FaUser size={18} className="text-secondary" />
                                  </div>
                                )}
                              </td>

                              {/* Name */}
                              <td>
                                <p className="fw-semibold mb-0">{candidate.name}</p>
                                <small className="text-muted">
                                  Added {new Date(candidate.created_at).toLocaleDateString()}
                                </small>
                              </td>

                              {/* Description */}
                              <td>
                                <p
                                  className="mb-0 small text-muted"
                                  style={{
                                    maxWidth: '200px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {candidate.description || '—'}
                                </p>
                              </td>

                              {/* Video indicator */}
                              <td className="text-center">
                                {candidate.video_url ? (
                                  <span className="badge bg-danger">
                                    <FaVideo className="me-1" />Video
                                  </span>
                                ) : (
                                  <span className="text-muted small">—</span>
                                )}
                              </td>

                              {/* Actions */}
                              <td>
                                <div className="d-flex gap-2">
                                  <button
                                    className="btn btn-sm btn-outline-warning d-flex align-items-center gap-1"
                                    onClick={() => openEditCandidate(candidate)}
                                    title="Edit candidate"
                                  >
                                    <FaEdit size={12} /> Edit
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
                                    onClick={() => handleDeleteCandidate(candidate.id, candidate.name)}
                                    title="Delete candidate"
                                  >
                                    <FaTrash size={12} /> Del
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                {/* ══ END CANDIDATES LIST ══ */}

              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;