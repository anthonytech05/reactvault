import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { saveTransaction } from '../utils/transactions';
import { api, tryApi } from '../utils/api';

export default function Send() {
  const user = JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [recipientAcct, setRecipientAcct] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const hasPin = !!user.transactionPin;

  async function handleLookup(e) {
    e.preventDefault();
    if (recipientAcct === (user.accountNumber || user.account_number)) {
      setStatus({ type: 'error', msg: 'You cannot send money to your own account.' });
      return;
    }
    setStatus(null);
    setLoading(true);

    try {
      // Try Django API validate-account
      const data = await tryApi(() => api.validateAccount(recipientAcct));

      if (data !== null) {
        if (data.success && data.name) {
          setRecipientName(data.name);
          setStep(2);
        } else {
          setStatus({ type: 'error', msg: data.message || 'Account number not found.' });
        }
        setLoading(false);
        return;
      }

      // Fallback: search localStorage users
      await new Promise(resolve => setTimeout(resolve, 900));
      const allUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');
      const recipient = allUsers.find(u => u.accountNumber === recipientAcct);
      if (!recipient) {
        setStatus({ type: 'error', msg: 'Account number not found. Please check and try again.' });
        setLoading(false);
        return;
      }
      const name = `${recipient.firstName || ''} ${recipient.lastName || ''}`.trim() || recipient.email;
      setRecipientName(name);
      setStep(2);
    } catch (err) {
      setStatus({ type: 'error', msg: err.message || 'Account lookup failed.' });
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(e) {
    e.preventDefault();
    const val = parseFloat(amount);
    const currentBalance = parseFloat((user.balance || '0').toString().replace(/,/g, '')) || 0;

    if (!val || val <= 0) {
      setStatus({ type: 'error', msg: 'Enter a valid amount.' });
      return;
    }
    if (val > currentBalance) {
      setStatus({ type: 'error', msg: 'Insufficient balance.' });
      return;
    }
    if (hasPin && pin !== user.transactionPin) {
      setStatus({ type: 'error', msg: 'Incorrect transaction PIN.' });
      return;
    }

    setLoading(true);

    try {
      // Try Django API transfer
      const data = await tryApi(() => api.transfer(recipientAcct, val, pin, note));

      if (data !== null) {
        if (data.success) {
          const ref = data.reference || ('TXN' + Date.now());
          const txnDate = data.date || new Date().toISOString();
          const newBalance = data.new_balance || (currentBalance - val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
          if (data.new_balance !== undefined) {
            const updated = { ...user, balance: data.new_balance };
            localStorage.setItem('vaultx_user', JSON.stringify(updated));
          }
          navigate('/dashboard/receipt', {
            state: {
              type: 'TRANSFER',
              amount: val,
              senderName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
              recipientName,
              recipientAcct,
              note,
              reference: ref,
              date: txnDate,
              newBalance,
            }
          });
          return;
        } else {
          setStatus({ type: 'error', msg: data.message || 'Transfer failed.' });
          setLoading(false);
          return;
        }
      }

      // Fallback: localStorage transfer
      await new Promise(resolve => setTimeout(resolve, 1400));
      const allUsers = JSON.parse(localStorage.getItem('vaultx_users') || '[]');

      const newSenderBalance = (currentBalance - val).toLocaleString('en-NG', { minimumFractionDigits: 2 });
      const updatedSender = { ...user, balance: newSenderBalance };
      localStorage.setItem('vaultx_user', JSON.stringify(updatedSender));

      const senderIdx = allUsers.findIndex(u => u.email === user.email);
      if (senderIdx !== -1) allUsers[senderIdx] = updatedSender;

      const recipientIdx = allUsers.findIndex(u => u.accountNumber === recipientAcct);
      if (recipientIdx !== -1) {
        const recipientBalance = parseFloat((allUsers[recipientIdx].balance || '0').toString().replace(/,/g, '')) || 0;
        allUsers[recipientIdx] = {
          ...allUsers[recipientIdx],
          balance: (recipientBalance + val).toLocaleString('en-NG', { minimumFractionDigits: 2 }),
        };
      }

      localStorage.setItem('vaultx_users', JSON.stringify(allUsers));

      const ref = 'TXN' + Date.now();
      const txnDate = new Date().toISOString();
      const senderName = `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email;

      saveTransaction(user.email, {
        type: 'TRANSFER_SENT',
        amount: val,
        description: note || `Transfer to ${recipientName}`,
        reference: ref,
        date: txnDate,
        status: 'COMPLETED',
        senderName,
        recipientName,
        recipientAcct,
      });

      if (recipientIdx !== -1) {
        saveTransaction(allUsers[recipientIdx].email, {
          type: 'TRANSFER_RECEIVED',
          amount: val,
          description: note || `Transfer from ${senderName}`,
          reference: ref,
          date: txnDate,
          status: 'COMPLETED',
          senderName,
          recipientName,
          recipientAcct,
        });
      }

      navigate('/dashboard/receipt', {
        state: {
          type: 'TRANSFER',
          amount: val,
          senderName,
          recipientName,
          recipientAcct,
          note,
          reference: ref,
          date: txnDate,
          newBalance: newSenderBalance,
        }
      });
    } catch (err) {
      setStatus({ type: 'error', msg: err.message || 'Transfer failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fp-wrapper">
      <div className="fp-container">
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>
        <div className="fp-card">
          <div className="fp-icon-wrap send">
            <span>&#8593;</span>
          </div>
          <h1 className="fp-title">Send Money</h1>
          <p className="fp-subtitle">Transfer funds to any PayWave account</p>

          <div className="fp-steps-row">
            {['Recipient', 'Amount & PIN', 'Done'].map((s, i) => (
              <div key={i} className={`fp-step ${step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}`}>
                <div className="fp-step-num">{step > i + 1 ? '✓' : i + 1}</div>
                <span>{s}</span>
              </div>
            ))}
          </div>

          {step === 1 && (
            <form onSubmit={handleLookup}>
              <div className="form-group">
                <label className="form-label">Recipient Account Number</label>
                <div className="input-wrap">
                  <span className="input-icon"></span>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Enter account number"
                    maxLength={13}
                    value={recipientAcct}
                    onChange={e => setRecipientAcct(e.target.value)}
                    required
                  />
                </div>
              </div>
              {status && <div className={`alert alert-${status.type}`}>⚠&nbsp;{status.msg}</div>}
              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Looking up...' : 'Verify Account'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleSend}>
              <div className="fp-recipient-confirmed">
                <div className="fp-rec-avatar">{recipientName[0]}</div>
                <div>
                  <p className="fp-rec-name">{recipientName}</p>
                  <p className="fp-rec-acct">{recipientAcct} · PayWave Bank</p>
                </div>
              </div>

              <div className="fp-balance-row">
                <span className="fp-balance-label">Your Balance</span>
                <span className="fp-balance-val">&#8358;{user.balance || '0.00'}</span>
              </div>

              <div className="form-group">
                <label className="form-label">Amount (&#8358;)</label>
                <div className="input-wrap">
                  <span className="input-icon">&#8358;</span>
                  <input type="number" className="form-input" placeholder="0.00" min="1" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Note (optional)</label>
                <div className="input-wrap">
                  <span className="input-icon">&#9997;</span>
                  <input type="text" className="form-input" placeholder="What's this for?" value={note} onChange={e => setNote(e.target.value)} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Transaction PIN
                  {!hasPin && <span className="fp-no-pin"> — <Link to="/dashboard/profile">set PIN in Profile</Link></span>}
                </label>
                <div className="input-wrap">
                  <span className="input-icon">&#128274;</span>
                  <input type="password" className="form-input" placeholder="4-digit PIN" maxLength={4} value={pin} onChange={e => setPin(e.target.value)} required />
                </div>
              </div>

              {status && <div className={`alert alert-${status.type}`}>⚠&nbsp;{status.msg}</div>}

              <div className="fp-two-btns">
                <button type="button" className="fp-btn-secondary" onClick={() => { setStep(1); setStatus(null); }}>Back</button>
                <button type="submit" className="btn-submit" disabled={loading} style={{ marginBottom: 0 }}>
                  {loading ? 'Sending...' : 'Send Money'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
