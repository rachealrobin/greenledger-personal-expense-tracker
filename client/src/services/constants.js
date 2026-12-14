export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Transportation',
  'Education',
  'Entertainment',
  'Healthcare',
  'Bills',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Gift',
  'Other',
];

export const ALL_CATEGORIES = Array.from(
  new Set([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES])
);

export const CATEGORY_COLORS = {
  Food: '#10b981',
  Shopping: '#3b82f6',
  Transportation: '#f59e0b',
  Education: '#8b5cf6',
  Entertainment: '#ec4899',
  Healthcare: '#ef4444',
  Bills: '#06b6d4',
  Salary: '#059669',
  Freelance: '#14b8a6',
  Business: '#0284c7',
  Investments: '#6366f1',
  Gift: '#d946ef',
  Other: '#64748b',
};

export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) {
    return new Date().toISOString().split('T')[0];
  }
  return new Date(dateValue).toISOString().split('T')[0];
};
