import React, { useState, useEffect } from 'react';
import { ArrowDownLeft, ArrowUpRight, Save } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  toDateInputValue,
} from '../services/constants';

const TransactionForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Transaction',
  loading = false,
}) => {
  const [type, setType] = useState(initialData?.type || 'expense');
  const [title, setTitle] = useState(initialData?.title || '');
  const [amount, setAmount] = useState(initialData?.amount || '');
  const [category, setCategory] = useState(
    initialData?.category || EXPENSE_CATEGORIES[0]
  );
  const [date, setDate] = useState(toDateInputValue(initialData?.date));
  const [description, setDescription] = useState(initialData?.description || '');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type || 'expense');
      setTitle(initialData.title || '');
      setAmount(initialData.amount ?? '');
      setCategory(initialData.category || EXPENSE_CATEGORIES[0]);
      setDate(toDateInputValue(initialData.date));
      setDescription(initialData.description || '');
    }
  }, [initialData]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const nextCategories =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!title.trim()) {
      setValidationError('Please enter a transaction title.');
      return;
    }

    const numericAmount = Number(amount);
    if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setValidationError('Please enter an amount greater than 0.');
      return;
    }

    if (!date) {
      setValidationError('Please select a transaction date.');
      return;
    }

    const success = await onSubmit({
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date,
      description: description.trim(),
    });

    // Reset fields after adding a new transaction (when not editing)
    if (success && !initialData) {
      setTitle('');
      setAmount('');
      setDescription('');
      setDate(toDateInputValue());
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {validationError && (
        <div className="alert alert-error" role="alert">
          <span>{validationError}</span>
        </div>
      )}

      <div className="form-group">
        <label>Transaction Type</label>
        <div className="type-toggle">
          <button
            type="button"
            className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`}
            onClick={() => handleTypeChange('expense')}
          >
            <ArrowUpRight size={17} />
            <span>Expense</span>
          </button>

          <button
            type="button"
            className={`type-btn ${type === 'income' ? 'active-income' : ''}`}
            onClick={() => handleTypeChange('income')}
          >
            <ArrowDownLeft size={17} />
            <span>Income</span>
          </button>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="tx-title">Title *</label>
        <input
          id="tx-title"
          type="text"
          className="form-control"
          placeholder={
            type === 'expense'
              ? 'e.g., Grocery Shopping, Bus Ticket'
              : 'e.g., Monthly Salary, Freelance Project'
          }
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          required
        />
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="tx-amount">Amount ($) *</label>
          <input
            id="tx-amount"
            type="number"
            step="0.01"
            min="0.01"
            className="form-control"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="tx-category">Category *</label>
          <select
            id="tx-category"
            className="form-control"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="tx-date">Date *</label>
        <input
          id="tx-date"
          type="date"
          className="form-control"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="tx-description">Description (Optional)</label>
        <textarea
          id="tx-description"
          rows="3"
          className="form-control"
          placeholder="Add any extra notes about this transaction..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={300}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          <Save size={17} />
          <span>{loading ? 'Saving...' : submitLabel}</span>
        </button>

        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TransactionForm;
