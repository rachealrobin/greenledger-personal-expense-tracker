const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Escape special regex characters so user search strings are safe.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * @desc    Create a new income or expense transaction
 * @route   POST /api/transactions
 * @access  Private
 */
const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, description } = req.body;

    if (!title || amount === undefined || amount === '' || !type || !category) {
      return res.status(400).json({
        message: 'Please provide title, amount, type, and category.',
      });
    }

    const parsedAmount = Number(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        message: 'Amount must be a positive number greater than 0.',
      });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      date: date ? new Date(date) : new Date(),
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      message: 'Transaction added successfully.',
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all transactions for the logged-in user (with optional filters)
 * @route   GET /api/transactions
 * @access  Private
 */
const getTransactions = async (req, res, next) => {
  try {
    const { type, category, search, sort } = req.query;

    // Always restrict query to the authenticated user's transactions
    const filter = { userId: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (search && search.trim()) {
      filter.title = {
        $regex: escapeRegex(search.trim()),
        $options: 'i',
      };
    }

    let sortOption = { date: -1, createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { date: 1, createdAt: 1 };
    } else if (sort === 'amount_high') {
      sortOption = { amount: -1, date: -1 };
    } else if (sort === 'amount_low') {
      sortOption = { amount: 1, date: -1 };
    }

    const transactions = await Transaction.find(filter).sort(sortOption);

    res.status(200).json({
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single transaction by ID (only if owned by logged-in user)
 * @route   GET /api/transactions/:id
 * @access  Private
 */
const getTransactionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    const transaction = await Transaction.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    res.status(200).json({ transaction });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing transaction owned by the logged-in user
 * @route   PUT /api/transactions/:id
 * @access  Private
 */
const updateTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    const existing = await Transaction.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    const { title, amount, type, category, date, description } = req.body;

    if (amount !== undefined) {
      const parsedAmount = Number(amount);
      if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({
          message: 'Amount must be a positive number greater than 0.',
        });
      }
      existing.amount = parsedAmount;
    }

    if (title !== undefined) existing.title = title.trim();
    if (type !== undefined) existing.type = type;
    if (category !== undefined) existing.category = category;
    if (date !== undefined) existing.date = new Date(date);
    if (description !== undefined) existing.description = description.trim();

    const updatedTransaction = await existing.save();

    res.status(200).json({
      message: 'Transaction updated successfully.',
      transaction: updatedTransaction,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a transaction owned by the logged-in user
 * @route   DELETE /api/transactions/:id
 * @access  Private
 */
const deleteTransaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    const deleted = await Transaction.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Transaction not found.' });
    }

    res.status(200).json({
      message: 'Transaction deleted successfully.',
      id,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get dashboard and analytics summary for the logged-in user
 * @route   GET /api/transactions/summary
 * @access  Private
 */
const getTransactionSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    // Allow optional month (1-12) and year filtering for reports/dashboard
    const targetYear = Number(req.query.year) || now.getUTCFullYear();
    const targetMonth = Number(req.query.month) || now.getUTCMonth() + 1;

    // 1. Overall totals by type
    const totalsAgg = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    let totalCount = 0;

    totalsAgg.forEach((item) => {
      totalCount += item.count;
      if (item._id === 'income') totalIncome = item.total;
      if (item._id === 'expense') totalExpenses = item.total;
    });

    const balance = totalIncome - totalExpenses;

    // 2. Monthly income and expenses grouped by UTC year + month
    const monthlyAgg = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type',
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Build a lookup map for months from aggregation results
    const monthMap = new Map();
    monthlyAgg.forEach((entry) => {
      const { year, month, type } = entry._id;
      const key = `${year}-${String(month).padStart(2, '0')}`;
      if (!monthMap.has(key)) {
        monthMap.set(key, {
          monthKey: key,
          year,
          month,
          label: `${MONTH_NAMES[month - 1]} ${year}`,
          income: 0,
          expenses: 0,
          transactionCount: 0,
        });
      }
      const bucket = monthMap.get(key);
      bucket.transactionCount += entry.count;
      if (type === 'income') bucket.income += entry.total;
      if (type === 'expense') bucket.expenses += entry.total;
    });

    // Ensure at least the last 6 months ending at current month appear cleanly on bar charts
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
      const y = d.getUTCFullYear();
      const m = d.getUTCMonth() + 1;
      const key = `${y}-${String(m).padStart(2, '0')}`;
      if (!monthMap.has(key)) {
        monthMap.set(key, {
          monthKey: key,
          year: y,
          month: m,
          label: `${MONTH_NAMES[m - 1]} ${y}`,
          income: 0,
          expenses: 0,
          transactionCount: 0,
        });
      }
    }

    const monthlySummary = Array.from(monthMap.values())
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-12)
      .map((item) => ({
        ...item,
        balance: item.income - item.expenses,
      }));

    const targetMonthKey = `${targetYear}-${String(targetMonth).padStart(2, '0')}`;
    const currentMonthStats = monthMap.get(targetMonthKey) || {
      monthKey: targetMonthKey,
      year: targetYear,
      month: targetMonth,
      label: `${MONTH_NAMES[targetMonth - 1]} ${targetYear}`,
      income: 0,
      expenses: 0,
      transactionCount: 0,
    };

    // 3. Overall expense breakdown by category
    const categoryAgg = await Transaction.aggregate([
      { $match: { userId, type: 'expense' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const categoryBreakdown = categoryAgg.map((item) => ({
      category: item._id,
      total: item.total,
      count: item.count,
      percentage:
        totalExpenses > 0 ? Number(((item.total / totalExpenses) * 100).toFixed(1)) : 0,
    }));

    // 4. Selected/current month expense breakdown by category
    const monthStart = new Date(Date.UTC(targetYear, targetMonth - 1, 1));
    const monthEnd = new Date(Date.UTC(targetYear, targetMonth, 1));

    const monthlyCategoryAgg = await Transaction.aggregate([
      {
        $match: {
          userId,
          type: 'expense',
          date: { $gte: monthStart, $lt: monthEnd },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const monthlyExpenseTotal = currentMonthStats.expenses;
    const monthlyCategoryBreakdown = monthlyCategoryAgg.map((item) => ({
      category: item._id,
      total: item.total,
      count: item.count,
      percentage:
        monthlyExpenseTotal > 0
          ? Number(((item.total / monthlyExpenseTotal) * 100).toFixed(1))
          : 0,
    }));

    // 5. Latest 5 recent transactions
    const recentTransactions = await Transaction.find({ userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(5);

    res.status(200).json({
      totalIncome,
      totalExpenses,
      balance,
      totalCount,
      currentMonth: {
        ...currentMonthStats,
        balance: currentMonthStats.income - currentMonthStats.expenses,
      },
      categoryBreakdown,
      monthlyCategoryBreakdown,
      monthlySummary,
      recentTransactions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
};
