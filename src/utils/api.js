const BASE_URL = 'http://127.0.0.1:8000';

async function request(endpoint, options = {}) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

/**
 * Wraps an API call and returns null if Django is unreachable (network error).
 * Throws if Django is reachable but returns a server error (wrong password, etc.).
 */
export async function tryApi(apiFn) {
  try {
    return await apiFn();
  } catch (err) {
    if (err instanceof TypeError) return null; // network error – Django not running
    throw err;
  }
}

export const api = {
  login: (email, password) =>
    request('/api/login/', { method: 'POST', body: JSON.stringify({ email, password }) }),

  signup: (firstName, lastName, email, password) =>
    request('/api/signup/', {
      method: 'POST',
      body: JSON.stringify({ first_name: firstName, last_name: lastName, email, password }),
    }),

  logout: () => request('/api/logout/', { method: 'POST' }),

  getDashboard: () => request('/api/dashboard/'),

  getProfile: () => request('/api/profile/'),

  updateProfile: (data) =>
    request('/api/profile/update/', { method: 'POST', body: JSON.stringify(data) }),

  getTransactions: () => request('/api/transactions/'),

  getTransaction: (id) => request(`/api/transaction/${id}/`),

  transfer: (recipientAccount, amount, pin, note) =>
    request('/api/transfer/', {
      method: 'POST',
      body: JSON.stringify({ recipient_account: recipientAccount, amount, pin, note }),
    }),

  deposit: (amount, reference) =>
    request('/api/deposit/', {
      method: 'POST',
      body: JSON.stringify({ amount, reference }),
    }),

  withdraw: (amount, bankName, accountNumber, pin) =>
    request('/api/withdraw/', {
      method: 'POST',
      body: JSON.stringify({ amount, bank_name: bankName, account_number: accountNumber, pin }),
    }),

  validateAccount: (accountNumber) =>
    request(`/api/validate-account/?account=${accountNumber}`),
};
