import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  ArrowRight,
  Clock,
  Tag,
  PieChart as PieChartIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTransactionSummary } from '../services/transactionService';
import { CATEGORY_COLORS, formatCurrency } from '../services/constants';
import SummaryCards from '../components/SummaryCards';
import TransactionTable from '../components/TransactionTable';
import AlertMessage from '../components/AlertMessage';

const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoading(true);
        const data = await getTransactionSummary();
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard summary.');
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const categoryBreakdown = summary?.categoryBreakdown || [];
  const recentTransactions = summary?.recentTransactions || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="page-subtitle">
            Here is your financial overview and recent spending activity.
          </p>
        </div>

        <Link to="/add-transaction" className="btn btn-primary">
          <PlusCircle size={18} />
          <span>Add Transaction</span>
        </Link>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <div className="card loading-state">Loading dashboard summary...</div>
      ) : (
        <>
          <SummaryCards summary={summary} />

          <div className="dashboard-grid">
            {/* Recent Transactions */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Clock size={18} style={{ color: 'var(--green-dark)' }} />
                  <span>Recent Transactions</span>
                </h2>
                <Link to="/transactions" className="link-accent">
                  <span>View All</span>
                  <ArrowRight size={15} />
                </Link>
              </div>

              <TransactionTable
                transactions={recentTransactions}
                showActions={false}
                emptyTitle="No transactions yet"
                emptySubtitle="Use the Add Transaction button to log your first income or expense."
              />
            </section>

            {/* Expense Breakdown by Category */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <Tag size={18} style={{ color: 'var(--green-dark)' }} />
                  <span>Expenses by Category</span>
                </h2>
                <Link to="/reports" className="link-accent">
                  <PieChartIcon size={15} />
                  <span>Reports</span>
                </Link>
              </div>

              {!categoryBreakdown.length ? (
                <div className="empty-state" style={{ padding: '28px 12px' }}>
                  <h3>No expenses recorded</h3>
                  <p style={{ marginBottom: 0 }}>
                    Category percentages will appear once you add an expense.
                  </p>
                </div>
              ) : (
                <div className="category-list">
                  {categoryBreakdown.map((item) => {
                    const color = CATEGORY_COLORS[item.category] || '#64748b';
                    return (
                      <div key={item.category} className="category-item">
                        <div className="category-row">
                          <div className="category-name-wrap">
                            <span
                              className="category-dot"
                              style={{ backgroundColor: color }}
                            />
                            <span>{item.category}</span>
                          </div>
                          <div>
                            <span className="category-amount">
                              {formatCurrency(item.total)}
                            </span>
                            <span className="category-percent">
                              ({item.percentage}%)
                            </span>
                          </div>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(item.percentage, 100)}%`,
                              backgroundColor: color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};

export default DashboardPage;
