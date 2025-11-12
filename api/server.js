const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Банковские данные (в реальном приложении это была бы база данных)
let accounts = [
  {
    id: 1,
    name: 'Основной счет',
    balance: 100000,
    type: 'current',
    currency: 'RUB'
  },
  {
    id: 2,
    name: 'Сберегательный счет',
    balance: 0,
    type: 'savings',
    currency: 'RUB'
  }
];

let transactions = [
  {
    id: 1,
    accountId: 1,
    type: 'income',
    amount: 50000,
    description: 'Зарплата',
    date: new Date('2024-01-15'),
    category: 'salary'
  },
  {
    id: 2,
    accountId: 1,
    type: 'expense',
    amount: 15000,
    description: 'Покупка продуктов',
    date: new Date('2024-01-16'),
    category: 'food'
  },
  {
    id: 3,
    accountId: 1,
    type: 'expense',
    amount: 5000,
    description: 'Коммунальные услуги',
    date: new Date('2024-01-17'),
    category: 'utilities'
  }
];

// API Routes

// Получить все счета
app.get('/api/accounts', (req, res) => {
  res.json(accounts);
});

// Получить конкретный счет
app.get('/api/accounts/:id', (req, res) => {
  const account = accounts.find(acc => acc.id === parseInt(req.params.id));
  if (!account) {
    return res.status(404).json({ error: 'Счет не найден' });
  }
  res.json(account);
});

// Создать новый счет
app.post('/api/accounts', (req, res) => {
  const { name, type, currency } = req.body;
  const newAccount = {
    id: accounts.length + 1,
    name,
    balance: 0,
    type,
    currency: currency || 'RUB'
  };
  accounts.push(newAccount);
  res.status(201).json(newAccount);
});

// Получить все транзакции
app.get('/api/transactions', (req, res) => {
  res.json(transactions);
});

// Получить транзакции по счету
app.get('/api/accounts/:id/transactions', (req, res) => {
  const accountId = parseInt(req.params.id);
  const accountTransactions = transactions.filter(t => t.accountId === accountId);
  res.json(accountTransactions);
});

// Создать новую транзакцию
app.post('/api/transactions', (req, res) => {
  const { accountId, type, amount, description, category } = req.body;
  
  // Найти счет
  const account = accounts.find(acc => acc.id === accountId);
  if (!account) {
    return res.status(404).json({ error: 'Счет не найден' });
  }

  // Создать транзакцию
  const newTransaction = {
    id: transactions.length + 1,
    accountId,
    type,
    amount: parseFloat(amount),
    description,
    date: new Date(),
    category: category || 'other'
  };

  // Обновить баланс счета
  if (type === 'income') {
    account.balance += newTransaction.amount;
  } else if (type === 'expense') {
    account.balance -= newTransaction.amount;
  }

  transactions.push(newTransaction);
  res.status(201).json(newTransaction);
});

// Получить статистику
app.get('/api/statistics', (req, res) => {
  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  res.json({
    totalBalance,
    totalIncome,
    totalExpenses,
    accountsCount: accounts.length,
    transactionsCount: transactions.length
  });
});

// Запуск сервера
function startAPIServer() {
  app.listen(PORT, () => {
    console.log(`🏦 Банковский API сервер запущен на порту ${PORT}`);
    console.log(`📊 Доступен по адресу: http://localhost:${PORT}`);
  });
}

module.exports = { startAPIServer };




