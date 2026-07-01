import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loadTransactions } from './utils/transactions';
import { api, tryApi } from './utils/api';

const CREDIT_TYPES = new Set(['DEPOSIT', 'TRANSFER_RECEIVED']);

const TYPE_LABELS = {
  DEPOSIT: 'Deposit',
  WITHDRAWAL: 'Withdrawal',
  TRANSFER_SENT: 'Transfer Sent',
  TRANSFER_RECEIVED: 'Transfer Received',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('vaultx_user') || '{}'));
  const [apiTxns, setApiTxns] = useState(null);

  useEffect(() => {
    const hasUser = localStorage.getItem('vaultx_user');
    const isLoggedIn = sessionStorage.getItem('vaultx_logged_in');
    if (!hasUser || !isLoggedIn) {
      navigate('/login');
      return;
    }

    // Try to refresh dashboard data from Django API
    tryApi(() => api.getDashboard()).then(data => {
      if (!data) return;
      if (data.customer) {
        setUser(data.customer);
        localStorage.setItem('vaultx_user', JSON.stringify(data.customer));
      }
      if (Array.isArray(data.transactions)) {
        setApiTxns(data.transactions);
      }
    });
  }, [navigate]);

  // Use API transactions when available, else fall back to localStorage
  const allTxns = useMemo(() => {
    if (apiTxns !== null) return apiTxns;
    return loadTransactions(user.email);
  }, [apiTxns, user.email]);

  const recentTxns = useMemo(() => allTxns.slice(0, 5), [allTxns]);

  const { income, expenses } = useMemo(() => {
    const now = new Date();
    const thisMonth = allTxns.filter(txn => {
      const d = new Date(txn.date || txn.timestamp);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const income = thisMonth
      .filter(txn => CREDIT_TYPES.has(txn.type || txn.transaction_type))
      .reduce((sum, txn) => sum + parseFloat(txn.amount || 0), 0);
    const expenses = thisMonth
      .filter(txn => !CREDIT_TYPES.has(txn.type || txn.transaction_type))
      .reduce((sum, txn) => sum + parseFloat(txn.amount || 0), 0);
    return { income, expenses };
  }, [allTxns]);

  const formattedIncome = income.toLocaleString('en-NG', { minimumFractionDigits: 2 });
  const formattedExpenses = expenses.toLocaleString('en-NG', { minimumFractionDigits: 2 });

  async function handleLogout() {
    tryApi(() => api.logout());
    sessionStorage.removeItem('vaultx_logged_in');
    localStorage.removeItem('vaultx_user');
    navigate('/login');
  }

  const avatarLetter = user.firstName ? user.firstName[0].toUpperCase() : 'U';
  const balance = user.balance ?? user.account_balance ?? '0.00';
  const accountNumber = user.accountNumber ?? user.account_number ?? 'N/A';
  const displayName = user.firstName
    ? `${user.lastName || ''} ${user.firstName || ''}`.trim()
    : (user.last_name ? `${user.last_name} ${user.first_name}` : '');

  return (
    <div className="dash-wrapper">
      <div className="dash-main">

        <Link to="/" className="back-link">Back to Home</Link>

        <div className="dash-header">
          <div>
            <h1 className="page-title">Account Dashboard</h1>
            <p className="page-subtitle">Manage your finances all in one place</p>
          </div>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>

        {/* Balance Card */}
        <div className="balance-card">
          <div className="balance-inner">
            <p className="balance-label">Total Account Balance</p>
            <h2 className="balance-amount">&#8358;{balance}</h2>
            <p className="balance-account-no">Account No: <span>{accountNumber}</span></p>
            <div className="balance-stats">
              <div className="balance-stat">
                <p className="balance-stat-label">Income (This Month)</p>
                <p className="balance-stat-value income">+&#8358;{formattedIncome}</p>
              </div>
              <div className="balance-stat">
                <p className="balance-stat-label">Expenses (This Month)</p>
                <p className="balance-stat-value expense">-&#8358;{formattedExpenses}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <h3 className="section-title">Quick Actions</h3>
        <div className="actions-grid">
          <Link to="/dashboard/send" className="action-card">
            <div className="action-icon send">&#8593;</div>
            <p className="action-title send">Send Money</p>
            <p className="action-subtitle">Transfer funds</p>
          </Link>
          <Link to="/dashboard/receive" className="action-card">
            <div className="action-icon receive">&#8595;</div>
            <p className="action-title receive">Receive Money</p>
            <p className="action-subtitle">Get your details</p>
          </Link>
          <Link to="/dashboard/deposit" className="action-card">
            <div className="action-icon deposit">&#43;</div>
            <p className="action-title deposit">Deposit</p>
            <p className="action-subtitle">Add funds</p>
          </Link>
          <Link to="/dashboard/withdraw" className="action-card">
            <div className="action-icon withdraw">&#8722;</div>
            <p className="action-title withdraw">Withdraw</p>
            <p className="action-subtitle">Cash out funds</p>
          </Link>
        </div>

        {/* Bottom Section */}
        <div className="bottom-grid">

          {/* Recent Transactions */}
          <div className="transactions-card">
            <div className="card-header">
              <h3>Recent Transactions</h3>
              <Link to="/dashboard/history">View All &#8594;</Link>
            </div>

            {recentTxns.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--gray)' }}>
                <p style={{ fontSize: '2rem', marginBottom: 8 }}>&#128203;</p>
                <p style={{ fontSize: '0.9rem' }}>No transactions yet. Make a deposit or transfer to get started.</p>
              </div>
            ) : (
              recentTxns.map(trx => {
                const txnType = trx.type || trx.transaction_type;
                const isCredit = CREDIT_TYPES.has(txnType);
                const label = TYPE_LABELS[txnType] || txnType;
                const date = new Date(trx.date || trx.timestamp).toLocaleString('en-NG', {
                  day: '2-digit', month: 'short', year: 'numeric',
                  hour: '2-digit', minute: '2-digit', hour12: true,
                });
                const amount = parseFloat(trx.amount).toLocaleString('en-NG', { minimumFractionDigits: 2 });
                return (
                  <div className="transaction-row" key={trx.id}>
                    <div className="transaction-left">
                      <div className={`tx-icon ${isCredit ? 'credit' : 'debit'}`}>
                        {isCredit ? '↓' : '↑'}
                      </div>
                      <div>
                        <p className="tx-name">{label}</p>
                        <p className="tx-date">{date}</p>
                      </div>
                    </div>
                    <p className={`tx-amount ${isCredit ? 'credit' : 'debit'}`}>
                      {isCredit ? '+' : '-'}&#8358;{amount}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Sidebar */}
          <div className="sidebar">

            {/* Account Info */}
            <div className="info-card">
              <h3>Account Info</h3>
              <div className="profile-row">
                <div className="profile-avatar">{avatarLetter}</div>
                <div>
                  {displayName ? (
                    <p className="profile-name">{displayName}</p>
                  ) : (
                    <p className="profile-name" style={{ color: 'var(--danger)' }}>Full name not set</p>
                  )}
                  <p className="profile-email">{user.email}</p>
                </div>
              </div>
              <div className="info-details">
                <div className="info-row">
                  <span className="info-row-label">Account Type</span>
                  <span className="info-row-value">Savings</span>
                </div>
                <div className="info-row">
                  <span className="info-row-label">Status</span>
                  <span className="badge-active">Active</span>
                </div>
                <div className="info-row">
                  <span className="info-row-label">Member Since</span>
                  <span className="info-row-value">Jun 2026</span>
                </div>
              </div>
            </div>

            {/* More Options */}
            <div className="info-card">
              <h3>More Options</h3>
              <Link to="/dashboard/profile" className="quick-link"><span>&#128100; My Profile</span><span>&rsaquo;</span></Link>
              <Link to="/dashboard/history" className="quick-link"><span>&#128196; Transaction History</span><span>&rsaquo;</span></Link>
              <a href="#" className="quick-link"><span>&#9881; Settings</span><span>&rsaquo;</span></a>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
