import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePaystackPayment } from 'react-paystack';
import { saveTransaction } from '../utils/transactions';

const publicKey = process.env.REACT_APP_PAYSTACK_PUBLIC_KEY;

export default function Receive() {
  const user = JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const [copied, setCopied] = useState(false);
  const [payerEmail, setPayerEmail] = useState('');
  const [requestAmount, setRequestAmount] = useState('');
  const [payStatus, setPayStatus] = useState(null);

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'Account Holder';

  const paystackConfig = {
    reference: new Date().getTime().toString(),
    email: payerEmail || 'payer@example.com',
    amount: Number(requestAmount) * 100,
    publicKey,
    metadata: {
      custom_fields: [
        { display_name: 'Payment To', variable_name: 'payment_to', value: fullName },
        { display_name: 'Account Number', variable_name: 'account_number', value: user.accountNumber },
      ],
    },
  };

  const initializePayment = usePaystackPayment(paystackConfig);

  function handleRequestPayment(e) {
    e.preventDefault();
    if (!payerEmail || !requestAmount || Number(requestAmount) <= 0) {
      setPayStatus({ type: 'error', msg: 'Please enter a valid payer email and amount.' });
      return;
    }
    setPayStatus(null);
    initializePayment(
      (ref) => {
        const val = parseFloat(requestAmount);
        const currentBalance = parseFloat((user.balance || '0').toString().replace(/,/g, '')) || 0;
        const newBalance = (currentBalance + val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
        const updated = { ...user, balance: newBalance };
        localStorage.setItem('vaultx_user', JSON.stringify(updated));

        // Sync to users array so balance persists after re-login
        const allUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
        const idx = allUsers.findIndex(u => u.email === user.email);
        if (idx !== -1) {
          allUsers[idx] = updated;
          localStorage.setItem('vaultx_users', JSON.stringify(allUsers));
        }

        saveTransaction(user.email, {
          type: 'TRANSFER_RECEIVED',
          amount: val,
          description: `Payment received via Paystack`,
          reference: ref.reference,
          date: new Date().toISOString(),
          status: 'COMPLETED',
          senderName: payerEmail,
          recipientName: fullName,
        });

        setPayStatus({ type: 'success', msg: `₦${val.toLocaleString('en-NG', { minimumFractionDigits: 2 })} received! Ref: ${ref.reference}` });
        setPayerEmail('');
        setRequestAmount('');
      },
      () => {
        setPayStatus({ type: 'error', msg: 'Payment was cancelled.' });
      }
    );
  }

  function copyAccount() {
    navigator.clipboard.writeText(user.accountNumber || '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="fp-wrapper">
      <div className="fp-container">
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>
        <div className="fp-card">
          <div className="fp-icon-wrap receive">
            <span>&#8595;</span>
          </div>
          <h1 className="fp-title">Receive Money</h1>
          <p className="fp-subtitle">Share your account details or request payment via Paystack</p>

          <div className="receive-details-card">
            <div className="receive-avatar">{fullName[0].toUpperCase()}</div>
            <p className="receive-name">{fullName}</p>
            <p className="receive-bank">PayWave Bank</p>

            <div className="receive-account-box">
              <p className="receive-account-label">Account Number</p>
              <p className="receive-account-number">{user.accountNumber || 'N/A'}</p>
              <button className="fp-copy-btn" onClick={copyAccount}>
                {copied ? '✓ Copied!' : '📋 Copy'}
              </button>
            </div>

            <div className="receive-info-rows">
              <div className="receive-info-row">
                <span>Account Name</span>
                <span>{fullName}</span>
              </div>
              <div className="receive-info-row">
                <span>Bank</span>
                <span>PayWave Bank</span>
              </div>
              <div className="receive-info-row">
                <span>Account Type</span>
                <span>Savings</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '28px' }}>
            <h3 className="fp-title" style={{ fontSize: '1.1rem', marginBottom: '6px' }}>Request Payment via Paystack</h3>
            <p className="fp-subtitle" style={{ marginBottom: '16px' }}>
              Enter the payer's email and amount, then open Paystack checkout for them to pay.
            </p>
            <form onSubmit={handleRequestPayment}>
              <div className="form-group">
                <label className="form-label">Payer's Email</label>
                <div className="input-wrap">
                  <span className="input-icon">&#9993;</span>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="payer@example.com"
                    value={payerEmail}
                    onChange={e => setPayerEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Amount to Request (&#8358;)</label>
                <div className="input-wrap">
                  <span className="input-icon">&#8358;</span>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="0.00"
                    min="1"
                    step="0.01"
                    value={requestAmount}
                    onChange={e => setRequestAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              {payStatus && (
                <div className={`alert alert-${payStatus.type}`}>
                  {payStatus.type === 'success' ? '✓' : '⚠'}&nbsp;{payStatus.msg}
                </div>
              )}

              <button type="submit" className="btn-submit">
                Request Payment via Paystack
              </button>
            </form>
          </div>

          <p className="receive-hint">
            &#128274; Your information is secure. Payments are processed by Paystack.
          </p>
        </div>
      </div>
    </div>
  );
}
