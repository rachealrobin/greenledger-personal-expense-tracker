import React from 'react';
import { Pencil, Trash2, ArrowDownLeft, ArrowUpRight, Receipt } from 'lucide-react';
import { formatCurrency, formatDate } from '../services/constants';

const TransactionTable = ({
  transactions = [],
  onEdit,
  onDelete,
  showActions = true,
  emptyTitle = 'No transactions found',
  emptySubtitle = 'Add your first income or expense transaction to start tracking.',
}) => {
  if (!transactions.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <Receipt size={22} />
        </div>
        <h3>{emptyTitle}</h3>
        <p>{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Title</th>
            <th>Category</th>
            <th>Type</th>
            <th>Amount</th>
            {showActions && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <tr key={tx._id}>
                <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                  {formatDate(tx.date)}
                </td>
                <td>
                  <div className="tx-title">{tx.title}</div>
                  {tx.description && (
                    <div className="tx-desc" title={tx.description}>
                      {tx.description}
                    </div>
                  )}
                </td>
                <td>
                  <span className="badge badge-category">{tx.category}</span>
                </td>
                <td>
                  <span className={`badge ${isIncome ? 'badge-income' : 'badge-expense'}`}>
                    {isIncome ? (
                      <ArrowDownLeft size={13} />
                    ) : (
                      <ArrowUpRight size={13} />
                    )}
                    {isIncome ? 'Income' : 'Expense'}
                  </span>
                </td>
                <td
                  className={`amount-cell ${
                    isIncome ? 'amount-income' : 'amount-expense'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatCurrency(tx.amount)}
                </td>
                {showActions && (
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="btn-icon edit"
                        onClick={() => onEdit(tx)}
                        title="Edit transaction"
                        aria-label={`Edit ${tx.title}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon delete"
                        onClick={() => onDelete(tx)}
                        title="Delete transaction"
                        aria-label={`Delete ${tx.title}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
