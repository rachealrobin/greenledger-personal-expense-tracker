import React from 'react';
import { TrendingUp, TrendingDown, Scale, CalendarDays } from 'lucide-react';
import { formatCurrency } from '../services/constants';

const SummaryCards = ({ summary }) => {
  const {
    totalIncome = 0,
    totalExpenses = 0,
    balance = 0,
    currentMonth = {},
  } = summary || {};

  return (
    <section className="summary-grid" aria-label="Financial overview">
      <div className="stat-card">
        <div className="stat-top">
          <span className="stat-label">Total Income</span>
          <div className="stat-icon income">
            <TrendingUp size={20} />
          </div>
        </div>
        <div className="stat-value positive">{formatCurrency(totalIncome)}</div>
        <div className="stat-note">All-time recorded earnings</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span className="stat-label">Total Expenses</span>
          <div className="stat-icon expense">
            <TrendingDown size={20} />
          </div>
        </div>
        <div className="stat-value negative">{formatCurrency(totalExpenses)}</div>
        <div className="stat-note">All-time recorded spending</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span className="stat-label">Current Balance</span>
          <div className="stat-icon balance">
            <Scale size={20} />
          </div>
        </div>
        <div className={`stat-value ${balance >= 0 ? 'positive' : 'negative'}`}>
          {formatCurrency(balance)}
        </div>
        <div className="stat-note">Net available balance</div>
      </div>

      <div className="stat-card">
        <div className="stat-top">
          <span className="stat-label">
            Monthly Expenses ({currentMonth.label || 'This Month'})
          </span>
          <div className="stat-icon monthly">
            <CalendarDays size={20} />
          </div>
        </div>
        <div className="stat-value">{formatCurrency(currentMonth.expenses || 0)}</div>
        <div className="stat-note">
          Income this month: {formatCurrency(currentMonth.income || 0)}
        </div>
      </div>
    </section>
  );
};

export default SummaryCards;
