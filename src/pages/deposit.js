import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PaystackButton } from 'react-paystack';
import { saveTransaction } from '../utils/transactions';
import { api, tryApi } from '../utils/api';

const publicKey = process.env.REACT_APP_PAYSTACK_PUBLIC_KEY;

export default function Deposit() {
  const user = JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPaystackButton, setShowPaystackButton] = useState(false);
  const [reference, setReference] = useState('');

  const componentProps = {
    reference,
    email: user?.email || 'user@example.com',
    amount: Number(amount) * 100,
    publicKey,
    text: 'Pay Now',
    onSuccess: async (ref) => {
      const val = parseFloat(amount);
      const currentBalance = parseFloat((user.balance || '0').toString().replace(/,/g, '')) || 0;
      const newBalance = (currentBalance + val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
      const txnDate = new Date().toISOString();
      const senderName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;

      // Notify Django API about the deposit
      const apiData = await tryApi(() => api.deposit(val, ref.reference));

      if (apiData && apiData.success) {
        // Use balance from Django if available
        const finalBalance = apiData.new_balance
          ? String(apiData.new_balance)
          : newBalance;
        const updated = { ...user, balance: finalBalance };
        localStorage.setItem('vaultx_user', JSON.stringify(updated));
        navigate('/dashboard/receipt', {
          state: {
            type: 'DEPOSIT',
            amount: val,
            senderName,
            recipientName: null,
            reference: ref.reference,
            date: txnDate,
            newBalance: finalBalance,
          }
        });
        return;
      }

      // Fallback: update balance in localStorage
      const updated = { ...user, balance: newBalance };
      localStorage.setItem('vaultx_user', JSON.stringify(updated));

      const allUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
      const idx = allUsers.findIndex(u => u.email === updated.email);
      if (idx !== -1) {
        allUsers[idx] = updated;
        localStorage.setItem('vaultx_users', JSON.stringify(allUsers));
      }

      saveTransaction(user.email, {
        type: 'DEPOSIT',
        amount: val,
        description: 'Deposit via Paystack',
        reference: ref.reference,
        date: txnDate,
        status: 'COMPLETED',
        senderName,
      });

      navigate('/dashboard/receipt', {
        state: {
          type: 'DEPOSIT',
          amount: val,
          senderName,
          recipientName: null,
          reference: ref.reference,
          date: txnDate,
          newBalance,
        }
      });
    },
    onClose: () => {
      setShowPaystackButton(false);
      setLoading(false);
    },
  };

  function handleDeposit(e) {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!val || val <= 0) {
      setStatus({ type: 'error', msg: 'Please enter a valid amount.' });
      return;
    }
    setStatus(null);
    setReference(new Date().getTime().toString());
    setShowPaystackButton(true);
  }

  return (
    <div className="fp-wrapper">
      <div className="fp-container">
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>
        <div className="fp-card">
          <div className="fp-icon-wrap deposit">
            <span>&#43;</span>
          </div>
          <h1 className="fp-title">Deposit Funds</h1>
          <p className="fp-subtitle">Add money to your PayWave account instantly</p>

          <div className="fp-balance-row">
            <span className="fp-balance-label">Current Balance</span>
            <span className="fp-balance-val">&#8358;{user.balance || '0.00'}</span>
          </div>

          {!showPaystackButton ? (
            <form>
              <div className="form-group">
                <label className="form-label">Amount to Deposit (&#8358;)</label>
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

              <button type="submit" className="btn-submit" disabled={loading} onClick={handleDeposit}>
                {loading ? 'Processing...' : 'Proceed to Deposit'}
              </button>
            </form>
          ) : (
            <PaystackButton {...componentProps} className="btn-submit" />
          )}

          {status && (
            <div className={`alert alert-${status.type}`}>
              {status.type === 'success' ? '✓' : '⚠'}&nbsp;{status.msg}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
