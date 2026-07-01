import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, tryApi } from '../utils/api';

function Section({ title, icon, children }) {
  return (
    <div className="profile-section">
      <div className="profile-section-header">
        <span className="profile-section-icon">{icon}</span>
        <h3>{title}</h3>
      </div>
      {children}
    </div>
  );
}

export default function Profile() {
  const getUser = () => JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const [user, setUser] = useState(getUser);

  const [personalStatus, setPersonalStatus] = useState(null);
  const [contactStatus, setContactStatus] = useState(null);
  const [pinStatus, setPinStatus] = useState(null);
  const [pwdStatus, setPwdStatus] = useState(null);

  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [bvn, setBvn] = useState(user.bvn || '');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showOldPwd, setShowOldPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  function saveLocal(updates, setStatus) {
    const updated = { ...getUser(), ...updates };
    localStorage.setItem('vaultx_user', JSON.stringify(updated));
    const users = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
    const idx = users.findIndex(u => u.email === updated.email);
    if (idx !== -1) {
      users[idx] = updated;
      localStorage.setItem('vaultx_users', JSON.stringify(users));
    }
    setUser(updated);
    setStatus({ type: 'success', msg: 'Saved successfully!' });
    setTimeout(() => setStatus(null), 3000);
  }

  async function handlePersonal(e) {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      setPersonalStatus({ type: 'error', msg: 'First and last name are required.' });
      return;
    }

    const updates = { firstName: firstName.trim(), lastName: lastName.trim() };

    const data = await tryApi(() => api.updateProfile({ first_name: firstName.trim(), last_name: lastName.trim() }));
    if (data !== null && !data.success) {
      setPersonalStatus({ type: 'error', msg: data.message || 'Update failed.' });
      return;
    }

    saveLocal(updates, setPersonalStatus);
  }

  async function handleContact(e) {
    e.preventDefault();
    if (phone && !/^[0-9]{10,11}$/.test(phone.replace(/\s/g, ''))) {
      setContactStatus({ type: 'error', msg: 'Enter a valid Nigerian phone number.' });
      return;
    }
    if (bvn && !/^[0-9]{11}$/.test(bvn)) {
      setContactStatus({ type: 'error', msg: 'BVN must be exactly 11 digits.' });
      return;
    }

    const updates = { phone, bvn };

    const data = await tryApi(() => api.updateProfile({ phone_number: phone, bvn }));
    if (data !== null && !data.success) {
      setContactStatus({ type: 'error', msg: data.message || 'Update failed.' });
      return;
    }

    saveLocal(updates, setContactStatus);
  }

  function handlePin(e) {
    e.preventDefault();
    if (!/^[0-9]{4}$/.test(newPin)) {
      setPinStatus({ type: 'error', msg: 'PIN must be exactly 4 digits.' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinStatus({ type: 'error', msg: 'PINs do not match.' });
      return;
    }
    saveLocal({ transactionPin: newPin }, setPinStatus);
    setNewPin('');
    setConfirmPin('');
  }

  function handlePassword(e) {
    e.preventDefault();
    const current = getUser();
    if (oldPwd !== current.password) {
      setPwdStatus({ type: 'error', msg: 'Current password is incorrect.' });
      return;
    }
    if (newPwd.length < 6) {
      setPwdStatus({ type: 'error', msg: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdStatus({ type: 'error', msg: 'New passwords do not match.' });
      return;
    }
    saveLocal({ password: newPwd }, setPwdStatus);
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
  }

  const avatarLetter = (user.firstName || user.email || 'U')[0].toUpperCase();

  return (
    <div className="fp-wrapper">
      <div className="fp-container profile-container">
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>

        <div className="profile-hero">
          <div className="profile-hero-avatar">{avatarLetter}</div>
          <div>
            <h1 className="fp-title" style={{ marginBottom: 4 }}>
              {user.firstName ? `${user.firstName} ${user.lastName}` : 'Your Profile'}
            </h1>
            <p className="fp-subtitle" style={{ marginBottom: 4 }}>{user.email}</p>
            <p className="fp-subtitle">Account: <strong>{user.accountNumber || 'N/A'}</strong></p>
          </div>
        </div>

        <Section title="Personal Information" icon="&#128100;">
          <form onSubmit={handlePersonal}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128100;</span>
                  <input type="text" className="form-input" placeholder="First name" value={firstName} onChange={e => setFirstName(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128100;</span>
                  <input type="text" className="form-input" placeholder="Last name" value={lastName} onChange={e => setLastName(e.target.value)} required />
                </div>
              </div>
            </div>
            {personalStatus && <div className={`alert alert-${personalStatus.type}`}>{personalStatus.type === 'success' ? '✓' : '⚠'}&nbsp;{personalStatus.msg}</div>}
            <button type="submit" className="profile-save-btn">Save Personal Info</button>
          </form>
        </Section>

        <Section title="Contact & Verification" icon="&#128241;">
          <form onSubmit={handleContact}>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-wrap">
                <span className="input-icon">&#128241;</span>
                <input type="tel" className="form-input" placeholder="e.g. 08012345678" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">BVN (Bank Verification Number)</label>
              <div className="input-wrap">
                <span className="input-icon">&#128196;</span>
                <input type="text" className="form-input" placeholder="11-digit BVN" maxLength={11} value={bvn} onChange={e => setBvn(e.target.value.replace(/\D/g, ''))} />
              </div>
              <p className="fp-field-hint">Your BVN is used to verify your identity and is kept private.</p>
            </div>
            {contactStatus && <div className={`alert alert-${contactStatus.type}`}>{contactStatus.type === 'success' ? '✓' : '⚠'}&nbsp;{contactStatus.msg}</div>}
            <button type="submit" className="profile-save-btn">Save Contact Info</button>
          </form>
        </Section>

        <Section title="Transaction PIN" icon="&#128272;">
          <form onSubmit={handlePin}>
            <p className="fp-field-hint" style={{ marginBottom: 16 }}>
              {user.transactionPin ? '✓ You have a PIN set. Enter a new one to change it.' : 'Set a 4-digit PIN to authorize withdrawals and transfers.'}
            </p>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">New PIN</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128272;</span>
                  <input type="password" className="form-input" placeholder="4 digits" maxLength={4} value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm PIN</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128272;</span>
                  <input type="password" className="form-input" placeholder="Repeat PIN" maxLength={4} value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))} required />
                </div>
              </div>
            </div>
            {pinStatus && <div className={`alert alert-${pinStatus.type}`}>{pinStatus.type === 'success' ? '✓' : '⚠'}&nbsp;{pinStatus.msg}</div>}
            <button type="submit" className="profile-save-btn">{user.transactionPin ? 'Change PIN' : 'Set PIN'}</button>
          </form>
        </Section>

        <Section title="Change Password" icon="&#128274;">
          <form onSubmit={handlePassword}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <div className="input-wrap">
                <span className="input-icon">&#128274;</span>
                <input type={showOldPwd ? 'text' : 'password'} className="form-input" placeholder="Your current password" value={oldPwd} onChange={e => setOldPwd(e.target.value)} required />
                <button type="button" className="input-toggle" onClick={() => setShowOldPwd(v => !v)}>&#128065;</button>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128274;</span>
                  <input type={showNewPwd ? 'text' : 'password'} className="form-input" placeholder="At least 6 characters" value={newPwd} onChange={e => setNewPwd(e.target.value)} required />
                  <button type="button" className="input-toggle" onClick={() => setShowNewPwd(v => !v)}>&#128065;</button>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div className="input-wrap">
                  <span className="input-icon">&#128274;</span>
                  <input type="password" className="form-input" placeholder="Repeat new password" value={confirmPwd} onChange={e => setConfirmPwd(e.target.value)} required />
                </div>
              </div>
            </div>
            {pwdStatus && <div className={`alert alert-${pwdStatus.type}`}>{pwdStatus.type === 'success' ? '✓' : '⚠'}&nbsp;{pwdStatus.msg}</div>}
            <button type="submit" className="profile-save-btn">Update Password</button>
          </form>
        </Section>
      </div>
    </div>
  );
}
