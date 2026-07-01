import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api, tryApi } from '../utils/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const accountCreated = location.state?.accountCreated === true;
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  async function handleSubmit(e) {
    e.preventDefault();
    const email = e.target.email.value.trim();
    const password = e.target.password.value;

    if (password.length < 6) {
      passwordRef.current.focus();
      passwordRef.current.style.border = '4px solid red';
      return;
    } else {
      passwordRef.current.style.border = '';
    }

    setLoading(true);
    setErrorMsg('');

    try {
      // Try Django API first
      const data = await tryApi(() => api.login(email, password));

      if (data !== null) {
        // Django API responded — use its result
        if (data.success) {
          if (data.customer) {
            localStorage.setItem('vaultx_user', JSON.stringify(data.customer));
          }
          sessionStorage.setItem('vaultx_logged_in', 'true');
          navigate('/dashboard');
          return;
        } else {
          setErrorMsg(data.message || 'Invalid email or password.');
          return;
        }
      }

      // Django unavailable — fall back to localStorage auth
      await new Promise(resolve => setTimeout(resolve, 600));
      const users = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
      const matchedUser = users.find(u => u.email === email && u.password === password);
      if (matchedUser) {
        localStorage.setItem('vaultx_user', JSON.stringify(matchedUser));
        sessionStorage.setItem('vaultx_logged_in', 'true');
        navigate('/dashboard');
      } else {
        setErrorMsg('Invalid email or password.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function controlPasswordRef() {
    if (passwordRef.current) {
      passwordRef.current.type = passwordRef.current.type === 'text' ? 'password' : 'text';
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-left">
        <div className="auth-left-content">
          <a href="/" className="nav-logo">
            <div className="logo-icon">P</div>
            <span>PayWave</span>
          </a>
          <h2 className="auth-tagline">
            Welcome back to<br/>
            <span className="gradient-text">secure payments</span>
          </h2>
          <p className="auth-desc">
            Log in to your PayWave account to send money, check your balance, and manage transactions — all in one place.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <div className="auth-feature-icon">&#128274;</div>
              <span>256-bit encryption on every transaction</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">&#9889;</div>
              <span>Instant transfers to 150+ countries</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">&#128242;</div>
              <span>Real-time alerts and notifications</span>
            </div>
            <div className="auth-feature">
              <div className="auth-feature-icon">&#127881;</div>
              <span>No monthly fees — ever</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">

          <a href="/" className="btn-back">
            &#8592; Back to Home
          </a>

          <h1 className="auth-title">Sign in to your account</h1>
          <p className="auth-subtitle">
            Don't have an account? <a href="/signup">Create one free</a>
          </p>

          <form id="login-form" onSubmit={handleSubmit}>

            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div className="input-wrap">
                <span className="input-icon">&#9993;</span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="form-input"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password">Password</label>
              <div className="input-wrap">
                <span className="input-icon">&#128274;</span>
                <input
                  type="password"
                  ref={passwordRef}
                  id="password"
                  name="password"
                  className="form-input"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button type="button" className="input-toggle" title="Show/hide password" onClick={controlPasswordRef}>
                  &#128065;
                </button>
              </div>
            </div>

            <div className="form-footer">
              <label className="form-check">
                <input type="checkbox" name="remember" />
                <span>Remember me for 30 days</span>
              </label>
              <a href="#" className="forgot-link">Forgot password?</a>
            </div>

            {accountCreated && (
              <div className="alert alert-success">
                &#10003;&nbsp; Account created successfully! Please sign in to continue.
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-error">
                &#9888;&nbsp; {errorMsg}
              </div>
            )}

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <div className="divider">or continue with</div>

          <div className="social-btns">
            <button className="btn-social">
              <span className="social-icon">G</span>
              Continue with Google
            </button>
            <button className="btn-social">
              <span className="social-icon">f</span>
              Continue with Facebook
            </button>
          </div>

          <p style={{ textAlign: 'center', marginTop: '28px', fontSize: '0.8rem', color: 'var(--gray-light)' }}>
            By signing in, you agree to our{' '}
            <a href="#" style={{ color: 'var(--primary)', fontWeight: '500' }}>Terms of Service</a> and{' '}
            <a href="#" style={{ color: 'var(--primary)', fontWeight: '500' }}>Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
