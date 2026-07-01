import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { loadTransactions } from '../utils/transactions';
import { api, tryApi } from '../utils/api';

const TYPE_LABELS = {
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  TRANSFER_SENT: 'Transfer Sent',
  TRANSFER_RECEIVED: 'Transfer Received',
};

const TYPE_ICONS = {
  DEPOSIT: '↓',
  WITHDRAWAL: '↑',
  TRANSFER_SENT: '↑',
  TRANSFER_RECEIVED: '↓',
};

const CREDIT_TYPES = new Set(['DEPOSIT', 'TRANSFER_RECEIVED']);

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'DEPOSIT', label: 'Deposits' },
  { key: 'TRANSFER_SENT', label: 'Sent' },
  { key: 'TRANSFER_RECEIVED', label: 'Received' },
  { key: 'WITHDRAWAL', label: 'Withdrawals' },
];

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function formatAmount(amount) {
  return parseFloat(amount).toLocaleString('en-NG', { minimumFractionDigits: 2 });
}

export default function History() {
  const user = JSON.parse(localStorage.getItem('vaultx_user') || '{}');
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [apiTxns, setApiTxns] = useState(null);

  useEffect(() => {
    tryApi(() => api.getTransactions()).then(data => {
      if (data && Array.isArray(data.transactions)) {
        setApiTxns(data.transactions);
      } else if (Array.isArray(data)) {
        setApiTxns(data);
      }
    });
  }, []);

  // Use API data when available, else fall back to localStorage
  const allTxns = useMemo(() => {
    if (apiTxns !== null) return apiTxns;
    return loadTransactions(user.email);
  }, [apiTxns, user.email]);

  const filtered = useMemo(() => {
    let list = filter === 'ALL' ? allTxns : allTxns.filter(t => (t.type || t.transaction_type) === filter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(t =>
        (t.description || '').toLowerCase().includes(q) ||
        (t.reference || '').toLowerCase().includes(q) ||
        (t.recipientName || t.receiver || '').toLowerCase().includes(q) ||
        (t.senderName || t.sender || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [allTxns, filter, search]);

  const totalIn = useMemo(() =>
    allTxns.filter(t => CREDIT_TYPES.has(t.type || t.transaction_type))
      .reduce((s, t) => s + parseFloat(t.amount || 0), 0),
    [allTxns]
  );
  const totalOut = useMemo(() =>
    allTxns.filter(t => !CREDIT_TYPES.has(t.type || t.transaction_type))
      .reduce((s, t) => s + parseFloat(t.amount || 0), 0),
    [allTxns]
  );

  return (
    <div className="fp-wrapper">
      <div className="fp-container" style={{ maxWidth: 720 }}>
        <Link to="/dashboard" className="btn-back">&#8592; Back to Dashboard</Link>

        <div className="history-header">
          <div>
            <h1 className="fp-title">Transaction History</h1>
            <p className="fp-subtitle">All your past transactions in one place</p>
          </div>
        </div>

        <div className="history-summary">
          <div className="history-summary-card credit">
            <span className="hs-label">Total Money In</span>
            <span className="hs-amount">+&#8358;{formatAmount(totalIn)}</span>
          </div>
          <div className="history-summary-card debit">
            <span className="hs-label">Total Money Out</span>
            <span className="hs-amount">-&#8358;{formatAmount(totalOut)}</span>
          </div>
          <div className="history-summary-card neutral">
            <span className="hs-label">Total Transactions</span>
            <span className="hs-amount">{allTxns.length}</span>
          </div>
        </div>

        <div className="input-wrap" style={{ marginBottom: 16 }}>
          <span className="input-icon">&#128269;</span>
          <input
            type="text"
            className="form-input"
            placeholder="Search by description, reference or name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="history-filters">
          {FILTERS.map(f => (
            <button
              key={f.key}
              className={`history-filter-btn ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">&#128203;</div>
            <p>No transactions found.</p>
            {allTxns.length === 0 && (
              <p style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
                Your transactions will appear here after your first deposit, transfer, or withdrawal.
              </p>
            )}
          </div>
        ) : (
          <div className="history-list">
            {filtered.map(txn => {
              const txnType = txn.type || txn.transaction_type;
              const isCredit = CREDIT_TYPES.has(txnType);
              const icon = TYPE_ICONS[txnType] || '•';
              const label = TYPE_LABELS[txnType] || txnType;
              return (
                <div className="history-item" key={txn.id}>
                  <div className={`tx-icon ${isCredit ? 'credit' : 'debit'}`} style={{ flexShrink: 0 }}>
                    {icon}
                  </div>
                  <div className="history-item-body">
                    <div className="history-item-top">
                      <span className="history-item-label">{label}</span>
                      <span className={`history-item-amount ${isCredit ? 'credit' : 'debit'}`}>
                        {isCredit ? '+' : '-'}&#8358;{formatAmount(txn.amount)}
                      </span>
                    </div>
                    <p className="history-item-desc">{txn.description}</p>
                    <div className="history-item-meta">
                      <span className="history-item-date">{formatDate(txn.date || txn.timestamp)}</span>
                      <span className="history-item-ref">{txn.reference}</span>
                      <span className={`history-item-status ${txn.status === 'COMPLETED' ? 'success' : 'pending'}`}>
                        {txn.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
