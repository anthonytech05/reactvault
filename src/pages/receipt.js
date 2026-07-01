import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Receipt() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    navigate('/dashboard');
    return null;
  }

  const { type, amount, senderName, recipientName, recipientAcct, note, reference, date, newBalance } = state;

  const formattedDate = new Date(date).toLocaleString('en-NG', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const formattedAmount = parseFloat(amount).toLocaleString('en-NG', { minimumFractionDigits: 2 });
  const isDeposit = type === 'DEPOSIT';
  const isWithdrawal = type === 'WITHDRAWAL';

  const typeLabel = isDeposit ? 'Deposit' : isWithdrawal ? 'Withdrawal' : 'Transfer';

  return (
    <div className="fp-wrapper">
      <div className="fp-container">
        <div className="fp-card" style={{ maxWidth: 480, margin: '0 auto' }}>

          {/* Success icon */}
          <div className="fp-success-screen">
            <div className="fp-success-icon">&#10003;</div>
            <h2 className="fp-success-title">
              {isDeposit ? 'Deposit Successful!' : isWithdrawal ? 'Withdrawal Successful!' : 'Transfer Successful!'}
            </h2>
            <p className="fp-success-msg">
              Your transaction has been processed successfully.
            </p>
          </div>

          {/* Receipt body */}
          <div className="receipt-body">
            <div className="receipt-amount-row">
              <span className="receipt-amount">&#8358;{formattedAmount}</span>
            </div>

            <div className="receipt-details">
              <div className="receipt-row">
                <span className="receipt-label">Transaction Type</span>
                <span className="receipt-value receipt-type">{typeLabel}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Account Name</span>
                <span className="receipt-value">{senderName}</span>
              </div>
              {isWithdrawal && recipientName && (
                <div className="receipt-row">
                  <span className="receipt-label">Withdrawn To</span>
                  <span className="receipt-value">{recipientName}</span>
                </div>
              )}
              {!isDeposit && !isWithdrawal && recipientName && (
                <>
                  <div className="receipt-row">
                    <span className="receipt-label">Recipient</span>
                    <span className="receipt-value">{recipientName}</span>
                  </div>
                  {recipientAcct && (
                    <div className="receipt-row">
                      <span className="receipt-label">Recipient Account</span>
                      <span className="receipt-value">{recipientAcct}</span>
                    </div>
                  )}
                </>
              )}
              {note && (
                <div className="receipt-row">
                  <span className="receipt-label">Note</span>
                  <span className="receipt-value">{note}</span>
                </div>
              )}
              <div className="receipt-row">
                <span className="receipt-label">Date &amp; Time</span>
                <span className="receipt-value">{formattedDate}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Reference</span>
                <span className="receipt-value receipt-ref">{reference}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Status</span>
                <span className="receipt-value receipt-status-success">Successful</span>
              </div>
              {newBalance && (
                <div className="receipt-row">
                  <span className="receipt-label">New Balance</span>
                  <span className="receipt-value">&#8358;{newBalance}</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            <Link to="/dashboard" className="btn-submit" style={{ textAlign: 'center', textDecoration: 'none' }}>
              Go to Dashboard
            </Link>
            <button
              className="fp-btn-secondary"
              onClick={() => window.print()}
              style={{ width: '100%' }}
            >
              &#128438; Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
