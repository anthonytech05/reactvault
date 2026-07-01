import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, tryApi } from '../utils/api';

export default function Signup() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const first_name = e.target.first_name.value.trim();
    const last_name = e.target.last_name.value.trim();
    const email = e.target.email.value.trim();
    const pwd = e.target.password.value;
    const confirmPwd = e.target.confirm_password.value;

    if (pwd !== confirmPwd) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Try Django API first
      const data = await tryApi(() => api.signup(first_name, last_name, email, pwd));

      if (data !== null) {
        if (data.success) {
          navigate('/login', { state: { accountCreated: true } });
          return;
        } else {
          setError(data.message || 'Registration failed.');
          return;
        }
      }

      // Django unavailable — fall back to localStorage registration
      await new Promise(resolve => setTimeout(resolve, 600));
      const existingUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
      if (existingUsers.some(u => u.email === email)) {
        setError('An account with this email already exists.');
        return;
      }

      const accountNumber = Math.floor(2000000000 + Math.random() * 8000000000).toString();
      const newUser = {
        firstName: first_name,
        lastName: last_name,
        email,
        password: pwd,
        accountNumber,
        balance: '0.00',
      };
      existingUsers.push(newUser);
      localStorage.setItem('vaultx_users', JSON.stringify(existingUsers));
      navigate('/login', { state: { accountCreated: true } });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function getStrength(pwd) {
    if (!pwd) return null;
    if (pwd.length < 6) return 'weak';
    const hasUpper = /[A-Z]/.test(pwd);
    const hasNum = /[0-9]/.test(pwd);
    const hasSymbol = /[^A-Za-z0-9]/.test(pwd);
    const score = [hasUpper, hasNum, hasSymbol].filter(Boolean).length;
    if (score >= 2 && pwd.length >= 10) return 'strong';
    if (score >= 1 && pwd.length >= 7) return 'medium';
    return 'weak';
  }

  const strength = getStrength(password);
  const strengthLabel = strength ? strength.charAt(0).toUpperCase() + strength.slice(1) : '';

  return (
    <div className="auth-page">

      <div className="auth-left">
        <div className="auth-left-content">
          <a href="/" className="nav-logo">
            <div className="logo-icon">Pw</div>
            <span>PayWave</span>
          </a>
          <h2 className="auth-tagline">
            Start your journey to<br />
            <span className="gradient-text">smarter payments</span>
          </h2>
          <p className="auth-desc">
            Join millions of users who trust PayWave to send money, manage finances,
            and transact securely — anytime, anywhere.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <div className="auth-feature-icon">&#127881;</div>
              <span>Free to sign up — no credit card needed</span>
            </div>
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
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">

          <a href="/" className="btn-back">
            &#8592; Back to Home
          </a>

          <h1 className="auth-title">Create your account</h1>
          <p className="auth-subtitle">
            Already have an account? <a href="/login">Sign in here</a>
          </p>

          <form id="signup-form" onSubmit={handleSubmit}>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="first-name">First Name</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128100;</span>
                  <input
                    type="text"
                    id="first-name"
                    name="first_name"
                    className="form-input"
                    placeholder="John"
                    autoComplete="given-name"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="last-name">Last Name</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128100;</span>
                  <input
                    type="text"
                    id="last-name"
                    name="last_name"
                    className="form-input"
                    placeholder="Doe"
                    autoComplete="family-name"
                    required
                  />
                </div>
              </div>
            </div>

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
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  className="form-input"
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowPassword(v => !v)}
                  title="Show/hide password"
                >
                  &#128065;
                </button>
              </div>
              {strength && (
                <div className="password-strength">
                  <div className="strength-bar">
                    <div className={`strength-fill ${strength}`} />
                  </div>
                  <span className="strength-text">Strength: {strengthLabel}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password">Confirm Password</label>
              <div className="input-wrap">
                <span className="input-icon">&#128274;</span>
                <input
                  type={showConfirm ? 'text' : 'password'}
                  id="confirm-password"
                  name="confirm_password"
                  className="form-input"
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="input-toggle"
                  onClick={() => setShowConfirm(v => !v)}
                  title="Show/hide password"
                >
                  &#128065;
                </button>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '24px' }}>
              <label className="form-check">
                <input type="checkbox" name="terms" required />
                <span>
                  I agree to the{' '}
                  <a href="#">Terms of Service</a> and{' '}
                  <a href="#">Privacy Policy</a>
                </span>
              </label>
            </div>

            {error && (
              <div className="alert alert-error">
                &#9888;&nbsp; {error}
              </div>
            )}

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <div className="divider">or sign up with</div>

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
            Already have an account?{' '}
            <a href="/login" style={{ color: 'var(--primary)', fontWeight: '500' }}>Sign in</a>
          </p>
        </div>
      </div>
    </div>
  );
}
