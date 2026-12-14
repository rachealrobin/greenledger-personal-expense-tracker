import React, { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title,
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import { PieChart as PieIcon, BarChart3, Calendar } from 'lucide-react';
import { getTransactionSummary } from '../services/transactionService';
import { CATEGORY_COLORS, formatCurrency } from '../services/constants';
import AlertMessage from '../components/AlertMessage';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
  Title
);

const ReportsPage = () => {
  const now = new Date();
  const defaultMonthValue = `${now.getUTCFullYear()}-${String(
    now.getUTCMonth() + 1
  ).padStart(2, '0')}`;

  const [selectedMonth, setSelectedMonth] = useState(defaultMonthValue);
  const [pieScope, setPieScope] = useState('monthly'); // 'monthly' | 'overall'
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const [yearStr, monthStr] = selectedMonth.split('-');
        const data = await getTransactionSummary({
          year: Number(yearStr),
          month: Number(monthStr),
        });
        setSummary(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load financial reports.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [selectedMonth]);

  const currentMonth = summary?.currentMonth || {
    label: selectedMonth,
    income: 0,
    expenses: 0,
    balance: 0,
  };

  const activeCategoryData =
    pieScope === 'monthly'
      ? summary?.monthlyCategoryBreakdown || []
      : summary?.categoryBreakdown || [];

  const monthlySummary = summary?.monthlySummary || [];

  // Pie Chart dataset for Expense Breakdown
  const pieChartData = {
    labels: activeCategoryData.map((item) => item.category),
    datasets: [
      {
        data: activeCategoryData.map((item) => item.total),
        backgroundColor: activeCategoryData.map(
          (item) => CATEGORY_COLORS[item.category] || '#64748b'
        ),
        borderColor: '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 16,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const val = ctx.raw || 0;
            const item = activeCategoryData[ctx.dataIndex];
            const pct = item ? item.percentage : 0;
            return ` ${ctx.label}: ${formatCurrency(val)} (${pct}%)`;
          },
        },
      },
    },
  };

  // Bar Chart dataset for Monthly Income vs Expenses
  const barChartData = {
    labels: monthlySummary.map((m) => m.label),
    datasets: [
      {
        label: 'Income',
        data: monthlySummary.map((m) => m.income),
        backgroundColor: '#10b981',
        borderRadius: 6,
      },
      {
        label: 'Expenses',
        data: monthlySummary.map((m) => m.expenses),
        backgroundColor: '#f87171',
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 16,
        },
      },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.raw || 0)}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => `$${value}`,
        },
        grid: {
          color: '#f1f5f9',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  const savingsRate =
    currentMonth.income > 0
      ? (((currentMonth.income - currentMonth.expenses) / currentMonth.income) * 100).toFixed(1)
      : '0.0';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">
            Visualize monthly income, spending habits, and category breakdowns.
          </p>
        </div>

        <div className="month-filter-wrap">
          <Calendar size={17} style={{ color: 'var(--text-muted)' }} />
          <input
            type="month"
            className="form-control"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            aria-label="Select report month"
            style={{ width: 'auto' }}
          />
        </div>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <div className="card loading-state">Loading financial analytics...</div>
      ) : (
        <>
          {/* Selected Month Snapshot */}
          <section className="summary-grid" aria-label="Monthly report summary">
            <div className="stat-card">
              <span className="stat-label">{currentMonth.label} Income</span>
              <div className="stat-value positive">
                {formatCurrency(currentMonth.income)}
              </div>
              <span className="stat-note">Recorded earnings for month</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">{currentMonth.label} Expenses</span>
              <div className="stat-value negative">
                {formatCurrency(currentMonth.expenses)}
              </div>
              <span className="stat-note">Recorded spending for month</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Monthly Net Savings</span>
              <div
                className={`stat-value ${
                  currentMonth.balance >= 0 ? 'positive' : 'negative'
                }`}
              >
                {formatCurrency(currentMonth.balance)}
              </div>
              <span className="stat-note">Income minus expenses</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Monthly Savings Rate</span>
              <div className="stat-value">{savingsRate}%</div>
              <span className="stat-note">Share of monthly income saved</span>
            </div>
          </section>

          {/* Charts */}
          <div className="charts-grid">
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <PieIcon size={18} style={{ color: 'var(--green-dark)' }} />
                  <span>Expense Breakdown</span>
                </h2>

                <select
                  className="form-control"
                  value={pieScope}
                  onChange={(e) => setPieScope(e.target.value)}
                  style={{ width: 'auto', padding: '6px 10px', fontSize: '0.84rem' }}
                  aria-label="Expense breakdown scope"
                >
                  <option value="monthly">{currentMonth.label}</option>
                  <option value="overall">All Time</option>
                </select>
              </div>

              {!activeCategoryData.length ? (
                <div className="empty-state" style={{ padding: '60px 16px' }}>
                  <h3>No expenses to chart</h3>
                  <p style={{ marginBottom: 0 }}>
                    Add expense transactions for this period to view the pie chart.
                  </p>
                </div>
              ) : (
                <div className="chart-container">
                  <Pie data={pieChartData} options={pieOptions} />
                </div>
              )}
            </section>

            <section className="card">
              <div className="card-header">
                <h2 className="card-title">
                  <BarChart3 size={18} style={{ color: 'var(--green-dark)' }} />
                  <span>Monthly Income vs. Expenses</span>
                </h2>
              </div>

              <div className="chart-container">
                <Bar data={barChartData} options={barOptions} />
              </div>
            </section>
          </div>

          {/* Monthly Financial Summary Table */}
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Monthly Summary History</h2>
            </div>

            <div className="table-wrapper">
              <table className="transaction-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Income</th>
                    <th>Expenses</th>
                    <th>Net Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {[...monthlySummary].reverse().map((row) => (
                    <tr key={row.monthKey}>
                      <td style={{ fontWeight: 600 }}>{row.label}</td>
                      <td className="amount-cell amount-income">
                        {formatCurrency(row.income)}
                      </td>
                      <td className="amount-cell amount-expense">
                        {formatCurrency(row.expenses)}
                      </td>
                      <td
                        className={`amount-cell ${
                          row.balance >= 0 ? 'amount-income' : 'amount-expense'
                        }`}
                      >
                        {formatCurrency(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default ReportsPage;
