
// src/data/mockData.js

// ==============================
// USERS (django.contrib.auth.User)
// ==============================
// ==============================
// USERS (Mock Django User Model)
// ==============================

export const users = [
  {
    id: 1,
    username: "john",
    password: "john1234",
    first_name: "John",
    last_name: "Doe",
    email: "john@example.com",
    is_staff: false,
    is_active: true,
  },

  {
    id: 2,
    username: "mary",
    password: "mary1234",
    first_name: "Mary",
    last_name: "Johnson",
    email: "mary@example.com",
    is_staff: false,
    is_active: true,
  },

  {
    id: 3,
    username: "sam",
    password: "sam1234",
    first_name: "Samuel",
    last_name: "Williams",
    email: "sam@example.com",
    is_staff: false,
    is_active: true,
  },

  {
    id: 4,
    username: "admin",
    password: "admin1234",
    first_name: "System",
    last_name: "Administrator",
    email: "admin@paywave.com",
    is_staff: true,
    is_active: true,
  },
];

export const customers = [
  {
    id: 1,
    user: 1,
    bvn: "22345678901",
    dob: "1998-05-12",
    phone_number: "08034567890",
    account_balance: 450000.5,
    account_number: "5912345678",
    pin: "1234",
    gender: "M",
  },

  {
    id: 2,
    user: 2,
    bvn: "33456789012",
    dob: "1996-10-03",
    phone_number: "08145678901",
    account_balance: 125500.75,
    account_number: "5923456789",
    pin: "2222",
    gender: "F",
  },

  {
    id: 3,
    user: 3,
    bvn: "44567890123",
    dob: "2000-02-14",
    phone_number: "07056789012",
    account_balance: 9800.0,
    account_number: "5934567890",
    pin: "3333",
    gender: "M",
  },

  {
    id: 4,
    user: 4,
    bvn: "55678901234",
    dob: "1990-11-20",
    phone_number: "09012345678",
    account_balance: 10000000,
    account_number: "5945678901",
    pin: "9999",
    gender: "U",
  },
];

export const transactions = [
  {
    id: 1,
    sender: 1,
    receiver: 2,
    amount: 25000,
    transaction_type: "TRANSFER",
    status: "COMPLETED",
    description: "Rent Payment",
    timestamp: "2026-05-10T09:12:00",
    reference: "TXN100001",
  },

  {
    id: 2,
    sender: 2,
    receiver: 1,
    amount: 5000,
    transaction_type: "TRANSFER",
    status: "COMPLETED",
    description: "Lunch Refund",
    timestamp: "2026-05-12T14:30:00",
    reference: "TXN100002",
  },

  {
    id: 3,
    sender: 1,
    receiver: null,
    amount: 150000,
    transaction_type: "DEPOSIT",
    status: "COMPLETED",
    description: "Salary",
    timestamp: "2026-05-15T08:00:00",
    reference: "TXN100003",
  },

  {
    id: 4,
    sender: 3,
    receiver: null,
    amount: 1000,
    transaction_type: "WITHDRAWAL",
    status: "COMPLETED",
    description: "ATM Withdrawal",
    timestamp: "2026-05-16T11:00:00",
    reference: "TXN100004",
  },

  {
    id: 5,
    sender: 2,
    receiver: 3,
    amount: 50000,
    transaction_type: "TRANSFER",
    status: "PENDING",
    description: "Business Payment",
    timestamp: "2026-05-18T16:20:00",
    reference: "TXN100005",
  },

  {
    id: 6,
    sender: 1,
    receiver: 3,
    amount: 300000,
    transaction_type: "TRANSFER",
    status: "FAILED",
    description: "School Fees",
    timestamp: "2026-05-20T10:30:00",
    reference: "TXN100006",
  },

  {
    id: 7,
    sender: 3,
    receiver: null,
    amount: 20000,
    transaction_type: "DEPOSIT",
    status: "COMPLETED",
    description: "Cash Deposit",
    timestamp: "2026-05-21T13:10:00",
    reference: "TXN100007",
  },

  {
    id: 8,
    sender: 2,
    receiver: null,
    amount: 15000,
    transaction_type: "WITHDRAWAL",
    status: "COMPLETED",
    description: "POS Withdrawal",
    timestamp: "2026-05-22T17:00:00",
    reference: "TXN100008",
  },
];

export const currentUser = users[0];

export const currentCustomer = customers.find(
    customer => customer.user === currentUser.id
);

export const getCustomerById = (id) =>
    customers.find(customer => customer.id === id);

export const getCustomerByAccountNumber = (accountNumber) =>
    customers.find(customer => customer.account_number === accountNumber);

export const getUserById = (id) =>
    users.find(user => user.id === id);

export const getTransactionsByCustomer = (customerId) =>
    transactions.filter(
        transaction =>
            transaction.sender === customerId ||
            transaction.receiver === customerId
    );

export const getSentTransactions = (customerId) =>
    transactions.filter(transaction => transaction.sender === customerId);

export const getReceivedTransactions = (customerId) =>
    transactions.filter(transaction => transaction.receiver === customerId);

export const getBalance = (customerId) => {
    const customer = customers.find(customer => customer.id === customerId);
    return customer?.account_balance || 0;
};

