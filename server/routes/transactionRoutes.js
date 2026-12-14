const express = require('express');
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Require valid JWT authentication for all transaction endpoints
router.use(protect);

// Summary endpoint must be defined BEFORE /:id so "summary" is not treated as an ID
router.get('/summary', getTransactionSummary);

router.route('/').get(getTransactions).post(createTransaction);

router
  .route('/:id')
  .get(getTransactionById)
  .put(updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
