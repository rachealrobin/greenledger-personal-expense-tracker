import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, X } from 'lucide-react';
import {
  getTransactions,
  updateTransaction,
  deleteTransaction,
} from '../services/transactionService';
import { ALL_CATEGORIES } from '../services/constants';
import TransactionTable from '../components/TransactionTable';
import TransactionForm from '../components/TransactionForm';
import AlertMessage from '../components/AlertMessage';

const TransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Filter & Sort state
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  // Feedback alerts
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Edit & Delete modals
  const [editingTx, setEditingTx] = useState(null);
  const [deletingTx, setDeletingTx] = useState(null);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const params = { sort: sortBy };
      if (typeFilter !== 'all') params.type = typeFilter;
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (search.trim()) params.search = search.trim();

      const data = await getTransactions(params);
      setTransactions(data.transactions || []);
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to load transactions.',
      });
    } finally {
      setLoading(false);
    }
  }, [typeFilter, categoryFilter, search, sortBy]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 200);

    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  const handleUpdate = async (formData) => {
    if (!editingTx) return false;
    try {
      setSubmitting(true);
      await updateTransaction(editingTx._id, formData);
      setEditingTx(null);
      setAlert({ type: 'success', message: 'Transaction updated successfully.' });
      await fetchTransactions();
      return true;
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to update transaction.',
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTx) return;
    try {
      setSubmitting(true);
      await deleteTransaction(deletingTx._id);
      setDeletingTx(null);
      setAlert({ type: 'success', message: 'Transaction deleted successfully.' });
      await fetchTransactions();
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to delete transaction.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle">
            Search, filter, edit, or delete your recorded income and expenses.
          </p>
        </div>

        <Link to="/add-transaction" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Add Transaction</span>
        </Link>
      </div>

      <AlertMessage
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ type: '', message: '' })}
      />

      <div className="card">
        {/* Filter and Search Bar */}
        <div className="filters-bar">
          <div className="input-with-icon">
            <Search size={16} className="input-icon-left" />
            <input
              type="text"
              className="form-control"
              placeholder="Search by transaction title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search transactions by title"
            />
          </div>

          <select
            className="form-control"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by type"
          >
            <option value="all">All Types</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
          </select>

          <select
            className="form-control"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="form-control"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort transactions"
          >
            <option value="newest">Date: Newest First</option>
            <option value="oldest">Date: Oldest First</option>
            <option value="amount_high">Amount: High to Low</option>
            <option value="amount_low">Amount: Low to High</option>
          </select>
        </div>

        {loading ? (
          <div className="loading-state">Loading transactions...</div>
        ) : (
          <TransactionTable
            transactions={transactions}
            onEdit={(tx) => setEditingTx(tx)}
            onDelete={(tx) => setDeletingTx(tx)}
            emptyTitle="No matching transactions"
            emptySubtitle="Try adjusting your search or filter selections, or add a new transaction."
          />
        )}
      </div>

      {/* Edit Transaction Modal */}
      {editingTx && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-header">
              <h2>Edit Transaction</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setEditingTx(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <TransactionForm
              initialData={editingTx}
              onSubmit={handleUpdate}
              onCancel={() => setEditingTx(null)}
              submitLabel="Update Transaction"
              loading={submitting}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTx && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h2>Delete Transaction</h2>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setDeletingTx(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Are you sure you want to delete{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                {deletingTx.title}
              </strong>
              ? This action cannot be undone.
            </p>

            <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeletingTx(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={handleConfirmDelete}
                disabled={submitting}
              >
                {submitting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;
