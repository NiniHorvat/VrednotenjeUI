import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';

export default function Login() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState(null);
  const navigate                = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError(null);

    try {
      const { token, error: err } = await fetch('http://localhost:5000/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      }).then(res => res.json());

      if (token) {
        console.log('🔑 JWT:', token);
        localStorage.setItem('jwt', token);
        navigate('/');
      } else {
        setError(err || 'Login failed');
      }
    } catch {
      setError('Network error');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Welcome Back</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              className="form-control"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="form-control"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Log In
          </button>
        </form>

        {error && <div className="alert">{error}</div>}

        <button
          type="button"
          className="btn-google"
          onClick={() => {
            window.location.href = 'http://localhost:5000/auth/google';
          }}
        >
          Log In with Google
        </button>

        <div className="login-footer">
          Don’t have an account?{' '}
          <Link to="/register">Register</Link>
        </div>
      </div>
    </div>
  );
}
