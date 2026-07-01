import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveTransaction } from '../utils/transactions';
import { api, tryApi } from '../utils/api';

export default function Withdraw() {
  const user = JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const hasPin = !!user.transactionPin;

  async function handleWithdraw(e) {
    e.preventDefault();
    const val = parseFloat(amount);
    const currentBalance = parseFloat((user.balance || '0').toString().replace(/,/g, '')) || 0;

    if (!val || val <= 0) {
      setStatus({ type: 'error', msg: 'Please enter a valid amount.' });
      return;
    }
    if (val > currentBalance) {
      setStatus({ type: 'error', msg: 'Insufficient balance for this withdrawal.' });
      return;
    }
    if (!bankName.trim() || !accountNumber.trim()) {
      setStatus({ type: 'error', msg: 'Please enter your bank name and account number.' });
      return;
    }
    if (hasPin && pin !== user.transactionPin) {
      setStatus({ type: 'error', msg: 'Incorrect transaction PIN.' });
      return;
    }
    if (!hasPin && !pin) {
      setStatus({ type: 'error', msg: 'Please set a transaction PIN in your profile first.' });
      return;
    }

    setLoading(true);

    try {
      // Try Django API withdraw
      const data = await tryApi(() => api.withdraw(val, bankName, accountNumber, pin));

      if (data !== null) {
        if (data.success) {
          const ref = data.reference || ('TXN' + Date.now());
          const txnDate = data.date || new Date().toISOString();
          const newBalance = data.new_balance || (currentBalance - val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
          if (data.new_balance !== undefined) {
            localStorage.setItem('vaultx_user', JSON.stringify({ ...user, balance: data.new_balance }));
          }
          navigate('/dashboard/receipt', {
            state: {
              type: 'WITHDRAWAL',
              amount: val,
              senderName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
              recipientName: `${bankName} — ${accountNumber}`,
              reference: ref,
              date: txnDate,
              newBalance,
            }
          });
          return;
        } else {
          setStatus({ type: 'error', msg: data.message || 'Withdrawal failed.' });
          setLoading(false);
          return;
        }
      }

      // Fallback: localStorage withdraw
      await new Promise(resolve => setTimeout(resolve, 1200));
      const newBalance = (currentBalance - val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
      const updated = { ...user, balance: newBalance };
      localStorage.setItem('vaultx_user', JSON.stringify(updated));

      const allUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
      const idx = allUsers.findIndex(u => u.email === user.email);
      if (idx !== -1) {
        allUsers[idx] = updated;
        localStorage.setItem('vaultx_users', JSON.stringify(allUsers));
      }

      const ref = 'TXN' + Date.now();
      const txnDate = new Date().toISOString();
      const senderName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;

      saveTransaction(user.email, {
        type: 'WITHDRAWAL',
        amount: val,
        description: `Withdrawal to ${bankName} (${accountNumber})`,
        reference: ref,
        date: txnDate,
        status: 'COMPLETED',
        senderName,
        bankName,
        bankAccount: accountNumber,
      });

      navigate('/dashboard/receipt', {
        state: {
          type: 'WITHDRAWAL',
          amount: val,
          senderName,
          recipientName: `${bankName} — ${accountNumber}`,
          reference: ref,
          date: txnDate,
          newBalance,
        }
      });
    } catch (err) {
      setStatus({ type: 'error', msg: err.message || 'Withdrawal failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fp-wrapper">
      <div className="fp-container">
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>
        <div className="fp-card">
          <div className="fp-icon-wrap withdraw">
            <span>&#8722;</span>
          </div>
          <h1 className="fp-title">Withdraw Funds</h1>
          <p className="fp-subtitle">Cash out money to your bank account</p>

          <div className="fp-balance-row">
            <span className="fp-balance-label">Available Balance</span>
            <span className="fp-balance-val">&#8358;{user.balance || '0.00'}</span>
          </div>

          <form onSubmit={handleWithdraw}>
            <div className="form-group">
              <label className="form-label">Amount to Withdraw (&#8358;)</label>
              <div className="input-wrap">
                <span className="input-icon">&#8358;</span>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="fp-quick-amounts">
              {[1000, 5000, 10000, 50000].map(q => (
                <button type="button" key={q} className="fp-quick-btn" onClick={() => setAmount(q)}>
                  &#8358;{q.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="form-group">
              <label className="form-label">Bank Name</label>
              <div className="input-wrap">
                <span className="input-icon">&#127981;</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. GTBank, Access, Zenith"
                  value={bankName}
                  onChange={e => setBankName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bank Account Number</label>
              <div className="input-wrap">
                <span className="input-icon">&#128196;</span>
                <input
                  type="text"
                  className="form-input"
                  placeholder="10-digit account number"
                  maxLength={10}
                  value={accountNumber}
                  onChange={e => setAccountNumber(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Transaction PIN
                {!hasPin && <span className="fp-no-pin"> (No PIN set — <Link to="/dashboard/profile">set one in Profile</Link>)</span>}
              </label>
              <div className="input-wrap">
                <span className="input-icon">&#128274;</span>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter 4-digit PIN"
                  maxLength={4}
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  required
                />
              </div>
            </div>

            {status && (
              <div className={`alert alert-${status.type}`}>
                {status.type === 'success' ? '✓' : '⚠'}&nbsp;{status.msg}
              </div>
            )}

            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Processing...' : 'Withdraw Now'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
