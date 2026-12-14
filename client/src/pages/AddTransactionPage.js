import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createTransaction } from '../services/transactionService';
import TransactionForm from '../components/TransactionForm';
import AlertMessage from '../components/AlertMessage';

const AddTransactionPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const handleCreate = async (formData) => {
    try {
      setLoading(true);
      setAlert({ type: '', message: '' });
      await createTransaction(formData);
      setAlert({
        type: 'success',
        message: 'Transaction added successfully! You can add another or view all transactions.',
      });
      return true;
    } catch (err) {
      setAlert({
        type: 'error',
        message: err.response?.data?.message || 'Failed to add transaction.',
      });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Transaction</h1>
          <p className="page-subtitle">
            Record a new income or expense entry to your personal ledger.
          </p>
        </div>

        <Link to="/transactions" className="btn btn-secondary">
          <ArrowLeft size={17} />
          <span>View Transactions</span>
        </Link>
      </div>

      <div className="card form-card">
        <AlertMessage
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ type: '', message: '' })}
        />

        <TransactionForm
          onSubmit={handleCreate}
          onCancel={() => navigate('/dashboard')}
          submitLabel="Add Transaction"
          loading={loading}
        />
      </div>
    </div>
  );
};

export default AddTransactionPage;
