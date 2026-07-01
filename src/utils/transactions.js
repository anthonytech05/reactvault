// Transaction history helpers — all data is stored in localStorage keyed by user email.
// Key format: vaultx_txns_<email>

function storageKey(email) {
  return `vaultx_txns_${email}`;
}

export function saveTransaction(email, txn) {
  const all = loadTransactions(email);
  all.unshift({ ...txn, id: 'TXN' + Date.now() + Math.floor(Math.random() * 1000) });
  localStorage.setItem(storageKey(email), JSON.stringify(all));
}

export function loadTransactions(email) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(email)) || '[]');
  } catch {
    return [];
  }
}
