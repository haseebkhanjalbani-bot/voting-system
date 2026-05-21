// frontend/src/pages/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FaVoteYea } from 'react-icons/fa';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await loginUser(formData);
      login(response.data.token, response.data.user);

      toast.success(`Welcome back, ${response.data.user.name}!`);

      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Login failed. Check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center"
      style={{ background: '#f0f2f5' }}
    >
      <div style={{ width: '100%', maxWidth: '460px', padding: '0 16px' }}>
        
        {/* ── Logo ── */}
        <div className="text-center mb-4">
          <FaVoteYea size={52} className="text-primary mb-2" />
          <h2 className="fw-bold mb-0">VoteSystem</h2>
          <p className="text-muted">Sign in to your account</p>
        </div>

        {/* ── Login Form ── */}
        <div className="card p-4">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100 py-2 fw-semibold"
              disabled={loading}
            >
              {loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Logging in...
                </span>
              ) : (
                'Login →'
              )}
            </button>
          </form>

          <p className="text-center mt-3 mb-0">
            New here?{' '}
            <Link to="/register" className="text-primary fw-semibold">
              Create an account
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;