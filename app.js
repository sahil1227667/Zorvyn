const STORAGE_KEY = 'finance-dashboard-state-v1';

const sampleTransactions = [
  { id: crypto.randomUUID(), date: '2026-01-05', amount: 5200, category: 'Salary', type: 'income' },
  { id: crypto.randomUUID(), date: '2026-01-09', amount: 180, category: 'Groceries', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-01-14', amount: 70, category: 'Transport', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-02-03', amount: 5200, category: 'Salary', type: 'income' },
  { id: crypto.randomUUID(), date: '2026-02-07', amount: 120, category: 'Utilities', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-02-20', amount: 240, category: 'Dining', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-03-01', amount: 1200, category: 'Freelance', type: 'income' },
  { id: crypto.randomUUID(), date: '2026-03-03', amount: 5200, category: 'Salary', type: 'income' },
  { id: crypto.randomUUID(), date: '2026-03-12', amount: 420, category: 'Shopping', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-03-15', amount: 260, category: 'Groceries', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-03-23', amount: 95, category: 'Entertainment', type: 'expense' },
  { id: crypto.randomUUID(), date: '2026-03-27', amount: 100, category: 'Transport', type: 'expense' }
];

const mockApi = {
  fetchTransactions() {
    return new Promise((resolve) => {
      window.setTimeout(() => {
        resolve(sampleTransactions.map((tx) => ({ ...tx, id: crypto.randomUUID() })));
      }, 650);
    });
  }
};

const initialState = {
  role: 'viewer',
  theme: 'light',
  search: '',
  typeFilter: 'all',
  categoryFilter: 'all',
  monthFilter: 'all',
  minAmount: '',
  maxAmount: '',
  groupBy: 'none',
  sortBy: 'date_desc',
  transactions: []
};

let state = loadState();

const el = {
  roleSelect: document.getElementById('roleSelect'),
  syncMockApiBtn: document.getElementById('syncMockApiBtn'),
  themeToggle: document.getElementById('themeToggle'),
  summaryCards: document.getElementById('summaryCards'),
  lineChart: document.getElementById('lineChart'),
  lineChartEmpty: document.getElementById('lineChartEmpty'),
  donutChart: document.getElementById('donutChart'),
  categoryLegend: document.getElementById('categoryLegend'),
  donutEmpty: document.getElementById('donutEmpty'),
  addTransactionBtn: document.getElementById('addTransactionBtn'),
  actionHeader: document.getElementById('actionHeader'),
  searchInput: document.getElementById('searchInput'),
  typeFilter: document.getElementById('typeFilter'),
  categoryFilter: document.getElementById('categoryFilter'),
  monthFilter: document.getElementById('monthFilter'),
  minAmountFilter: document.getElementById('minAmountFilter'),
  maxAmountFilter: document.getElementById('maxAmountFilter'),
  groupBy: document.getElementById('groupBy'),
  sortBy: document.getElementById('sortBy'),
  resetFilters: document.getElementById('resetFilters'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  transactionBody: document.getElementById('transactionBody'),
  tableEmpty: document.getElementById('tableEmpty'),
  insightsList: document.getElementById('insightsList'),
  dialog: document.getElementById('transactionDialog'),
  form: document.getElementById('transactionForm'),
  dialogTitle: document.getElementById('dialogTitle'),
  transactionId: document.getElementById('transactionId'),
  formDate: document.getElementById('formDate'),
  formCategory: document.getElementById('formCategory'),
  formType: document.getElementById('formType'),
  formAmount: document.getElementById('formAmount'),
  cancelDialog: document.getElementById('cancelDialog')
  ,
  toastStack: document.getElementById('toastStack')
};

setupEventListeners();
bootstrap();

async function bootstrap() {
  if (!state.transactions.length) {
    await syncFromMockApi(false);
  }
  render();
}

function setupEventListeners() {
  el.roleSelect.addEventListener('change', (event) => {
    state.role = event.target.value;
    persistState();
    renderRoleUI();
    renderTransactionsTable();
    showToast(`Role changed to ${state.role === 'admin' ? 'Admin' : 'Viewer'}.`, 'info');
  });

  el.themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    persistState();
    showToast(`${state.theme === 'dark' ? 'Dark' : 'Light'} mode enabled.`, 'info');
  });

  el.syncMockApiBtn.addEventListener('click', async () => {
    await syncFromMockApi(true);
    render();
  });

  el.searchInput.addEventListener('input', (event) => {
    state.search = event.target.value.trim();
    persistState();
    renderTransactionsTable();
  });

  el.typeFilter.addEventListener('change', (event) => {
    state.typeFilter = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.categoryFilter.addEventListener('change', (event) => {
    state.categoryFilter = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.monthFilter.addEventListener('change', (event) => {
    state.monthFilter = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.minAmountFilter.addEventListener('input', (event) => {
    state.minAmount = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.maxAmountFilter.addEventListener('input', (event) => {
    state.maxAmount = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.groupBy.addEventListener('change', (event) => {
    state.groupBy = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.sortBy.addEventListener('change', (event) => {
    state.sortBy = event.target.value;
    persistState();
    renderTransactionsTable();
  });

  el.resetFilters.addEventListener('click', () => {
    state.search = '';
    state.typeFilter = 'all';
    state.categoryFilter = 'all';
    state.monthFilter = 'all';
    state.minAmount = '';
    state.maxAmount = '';
    state.groupBy = 'none';
    state.sortBy = 'date_desc';
    persistState();
    hydrateInputs();
    renderTransactionsTable();
    showToast('Filters reset.', 'info');
  });

  el.exportCsvBtn.addEventListener('click', () => {
    exportTransactions('csv');
  });

  el.exportJsonBtn.addEventListener('click', () => {
    exportTransactions('json');
  });

  el.addTransactionBtn.addEventListener('click', () => {
    if (state.role !== 'admin') {
      showToast('Switch to Admin to add transactions.', 'warn');
      return;
    }
    openDialogForCreate();
  });

  el.cancelDialog.addEventListener('click', () => el.dialog.close());

  el.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.role !== 'admin') return;

    const payload = {
      id: el.transactionId.value || crypto.randomUUID(),
      date: el.formDate.value,
      category: el.formCategory.value.trim(),
      type: el.formType.value,
      amount: Number(el.formAmount.value)
    };

    if (!payload.date || !payload.category || !payload.amount || payload.amount <= 0) {
      return;
    }

    const existingIndex = state.transactions.findIndex((tx) => tx.id === payload.id);
    if (existingIndex >= 0) {
      state.transactions[existingIndex] = payload;
      showToast('Transaction updated.', 'success');
    } else {
      state.transactions.push(payload);
      showToast('Transaction added.', 'success');
    }

    persistState();
    el.dialog.close();
    render();
  });
}

function render() {
  document.documentElement.setAttribute('data-theme', state.theme);
  hydrateInputs();
  populateCategoryFilter();
  populateMonthFilter();
  renderRoleUI();
  renderSummaryCards();
  renderLineChart();
  renderDonutChart();
  renderTransactionsTable();
  renderInsights();
}

function hydrateInputs() {
  el.roleSelect.value = state.role;
  el.searchInput.value = state.search;
  el.typeFilter.value = state.typeFilter;
  el.categoryFilter.value = state.categoryFilter;
  el.monthFilter.value = state.monthFilter;
  el.minAmountFilter.value = state.minAmount;
  el.maxAmountFilter.value = state.maxAmount;
  el.groupBy.value = state.groupBy;
  el.sortBy.value = state.sortBy;
}

function renderRoleUI() {
  const isAdmin = state.role === 'admin';
  el.addTransactionBtn.disabled = !isAdmin;
  el.addTransactionBtn.title = isAdmin ? 'Add a new transaction' : 'Switch to Admin to modify data';
  el.actionHeader.classList.toggle('hidden', !isAdmin);
}

function renderSummaryCards() {
  const totals = state.transactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') acc.income += tx.amount;
      if (tx.type === 'expense') acc.expense += tx.amount;
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const balance = totals.income - totals.expense;
  const savingsRate = totals.income ? ((balance / totals.income) * 100).toFixed(1) : '0.0';

  const cards = [
    { title: 'Total Balance', value: formatCurrency(balance), note: `${savingsRate}% savings rate` },
    { title: 'Income', value: formatCurrency(totals.income), note: `${countByType('income')} income transactions` },
    { title: 'Expenses', value: formatCurrency(totals.expense), note: `${countByType('expense')} expense transactions` }
  ];

  el.summaryCards.innerHTML = cards
    .map(
      (card) => `
      <article class="card">
        <p>${card.title}</p>
        <h3>${card.value}</h3>
        <small>${card.note}</small>
      </article>
    `
    )
    .join('');
}

function renderLineChart() {
  if (!state.transactions.length) {
    el.lineChart.innerHTML = '';
    el.lineChartEmpty.classList.remove('hidden');
    return;
  }

  const monthly = getMonthlyBalance(state.transactions, 6);
  el.lineChart.innerHTML = '';

  if (!monthly.length) {
    el.lineChartEmpty.classList.remove('hidden');
    return;
  }

  el.lineChartEmpty.classList.add('hidden');

  const width = 680;
  const height = 220;
  const padding = { top: 20, right: 20, bottom: 30, left: 40 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const values = monthly.map((m) => m.balance);
  const min = Math.min(0, ...values);
  const max = Math.max(...values, 1);
  const range = max - min || 1;

  const points = monthly.map((item, index) => {
    const x = padding.left + (index / (monthly.length - 1 || 1)) * chartW;
    const y = padding.top + ((max - item.balance) / range) * chartH;
    return { ...item, x, y };
  });

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  const labels = points
    .map(
      (p) => `<text class="label" x="${p.x}" y="${height - 8}" text-anchor="middle">${p.month}</text>`
    )
    .join('');

  const circles = points
    .map((p) => `<circle class="point" cx="${p.x}" cy="${p.y}" r="4"><title>${p.month}: ${formatCurrency(p.balance)}</title></circle>`)
    .join('');

  el.lineChart.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <line class="axis" x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${height - padding.bottom}"></line>
      <line class="axis" x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}"></line>
      <path class="line" d="${path}"></path>
      ${circles}
      ${labels}
    </svg>
  `;
}

function renderDonutChart() {
  const expenses = state.transactions.filter((tx) => tx.type === 'expense');
  const byCategory = groupByCategory(expenses);
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  if (!entries.length) {
    el.donutChart.style.background = 'var(--panel-border)';
    el.categoryLegend.innerHTML = '';
    el.donutEmpty.classList.remove('hidden');
    return;
  }

  el.donutEmpty.classList.add('hidden');

  const total = entries.reduce((sum, [, value]) => sum + value, 0);
  const palette = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#06b6d4'];

  let start = 0;
  const segments = entries.map(([, value], idx) => {
    const percent = (value / total) * 100;
    const end = start + percent;
    const color = palette[idx % palette.length];
    const segment = `${color} ${start}% ${end}%`;
    start = end;
    return segment;
  });

  el.donutChart.style.background = `conic-gradient(${segments.join(', ')})`;

  el.categoryLegend.innerHTML = entries
    .map(([category, value], idx) => {
      const pct = ((value / total) * 100).toFixed(1);
      const color = palette[idx % palette.length];
      return `
      <li>
        <span><span class="dot" style="background:${color}"></span>${escapeHtml(category)}</span>
        <strong>${pct}%</strong>
      </li>
      `;
    })
    .join('');
}

function renderTransactionsTable() {
  const isAdmin = state.role === 'admin';
  const filtered = getFilteredAndSortedTransactions();
  const columnCount = isAdmin ? 5 : 4;

  if (!filtered.length) {
    el.transactionBody.innerHTML = '';
    el.tableEmpty.classList.remove('hidden');
    return;
  }

  el.tableEmpty.classList.add('hidden');

  if (state.groupBy === 'none') {
    el.transactionBody.innerHTML = filtered
      .map((tx) => renderTransactionRow(tx, isAdmin))
      .join('');
  } else {
    const grouped = groupTransactions(filtered, state.groupBy);
    el.transactionBody.innerHTML = Object.entries(grouped)
      .map(([groupName, rows]) => {
        const groupTotal = rows.reduce((sum, tx) => sum + tx.amount, 0);
        const groupHeader = `<tr class="group-row"><td colspan="${columnCount}">${escapeHtml(groupName)} (${rows.length}) • ${formatCurrency(groupTotal)}</td></tr>`;
        return `${groupHeader}${rows.map((tx) => renderTransactionRow(tx, isAdmin)).join('')}`;
      })
      .join('');
  }

  const editButtons = el.transactionBody.querySelectorAll('[data-edit-id]');
  editButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const target = state.transactions.find((tx) => tx.id === button.dataset.editId);
      if (target) openDialogForEdit(target);
    });
  });
}

function renderInsights() {
  const txs = state.transactions;
  if (!txs.length) {
    el.insightsList.innerHTML = '<li>No data available yet. Add transactions to generate insights.</li>';
    return;
  }

  const expenses = txs.filter((t) => t.type === 'expense');
  const byCategory = groupByCategory(expenses);
  const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

  const { thisMonthExpense, lastMonthExpense } = getMonthComparison(txs);
  const diff = thisMonthExpense - lastMonthExpense;
  const trendText =
    diff === 0
      ? 'Expenses are unchanged compared to last month.'
      : `Expenses are ${formatCurrency(Math.abs(diff))} ${diff > 0 ? 'higher' : 'lower'} than last month.`;

  const avgExpense = expenses.length
    ? expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length
    : 0;

  el.insightsList.innerHTML = `
    <li>Highest spending category: <strong>${topCategory ? escapeHtml(topCategory[0]) : 'N/A'}</strong>.</li>
    <li>${trendText}</li>
    <li>Average expense transaction: <strong>${formatCurrency(avgExpense)}</strong>.</li>
  `;
}

function openDialogForCreate() {
  el.dialogTitle.textContent = 'Add Transaction';
  el.form.reset();
  el.transactionId.value = '';
  el.formType.value = 'expense';
  el.formDate.value = new Date().toISOString().slice(0, 10);
  el.dialog.showModal();
}

function openDialogForEdit(tx) {
  if (state.role !== 'admin') return;
  el.dialogTitle.textContent = 'Edit Transaction';
  el.transactionId.value = tx.id;
  el.formDate.value = tx.date;
  el.formCategory.value = tx.category;
  el.formType.value = tx.type;
  el.formAmount.value = String(tx.amount);
  el.dialog.showModal();
}

function getFilteredAndSortedTransactions() {
  const searchLower = state.search.toLowerCase();
  const minAmount = state.minAmount === '' ? null : Number(state.minAmount);
  const maxAmount = state.maxAmount === '' ? null : Number(state.maxAmount);

  const filtered = state.transactions.filter((tx) => {
    const matchesSearch =
      !searchLower ||
      tx.category.toLowerCase().includes(searchLower) ||
      String(tx.amount).includes(searchLower);

    const matchesType = state.typeFilter === 'all' || tx.type === state.typeFilter;
    const matchesCategory = state.categoryFilter === 'all' || tx.category === state.categoryFilter;
    const matchesMonth = state.monthFilter === 'all' || tx.date.slice(0, 7) === state.monthFilter;
    const matchesMin = minAmount === null || tx.amount >= minAmount;
    const matchesMax = maxAmount === null || tx.amount <= maxAmount;

    return matchesSearch && matchesType && matchesCategory && matchesMonth && matchesMin && matchesMax;
  });

  return filtered.sort((a, b) => {
    switch (state.sortBy) {
      case 'date_asc':
        return a.date.localeCompare(b.date);
      case 'amount_desc':
        return b.amount - a.amount;
      case 'amount_asc':
        return a.amount - b.amount;
      case 'date_desc':
      default:
        return b.date.localeCompare(a.date);
    }
  });
}

function populateCategoryFilter() {
  const categories = [...new Set(state.transactions.map((tx) => tx.category))].sort();
  const existing = new Set(['all', ...categories]);

  const previous = state.categoryFilter;

  el.categoryFilter.innerHTML = '<option value="all">All Categories</option>';
  categories.forEach((cat) => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    el.categoryFilter.appendChild(option);
  });

  state.categoryFilter = existing.has(previous) ? previous : 'all';
  el.categoryFilter.value = state.categoryFilter;
}

function populateMonthFilter() {
  const months = [...new Set(state.transactions.map((tx) => tx.date.slice(0, 7)))].sort().reverse();
  const existing = new Set(['all', ...months]);
  const previous = state.monthFilter;

  el.monthFilter.innerHTML = '<option value="all">All Months</option>';
  months.forEach((month) => {
    const option = document.createElement('option');
    option.value = month;
    option.textContent = monthKeyToLabel(month);
    el.monthFilter.appendChild(option);
  });

  state.monthFilter = existing.has(previous) ? previous : 'all';
  el.monthFilter.value = state.monthFilter;
}

function renderTransactionRow(tx, isAdmin) {
  const actionCell = isAdmin
    ? `<td><button class="btn ghost" data-edit-id="${tx.id}">Edit</button></td>`
    : '';

  return `
    <tr>
      <td>${formatDate(tx.date)}</td>
      <td>${escapeHtml(tx.category)}</td>
      <td><span class="badge ${tx.type}">${tx.type}</span></td>
      <td class="text-right">${formatCurrency(tx.amount)}</td>
      ${actionCell}
    </tr>
  `;
}

function groupTransactions(transactions, mode) {
  return transactions.reduce((acc, tx) => {
    let key = 'Other';
    if (mode === 'category') key = tx.category;
    if (mode === 'type') key = tx.type;
    if (mode === 'month') key = monthKeyToLabel(tx.date.slice(0, 7));
    if (!acc[key]) acc[key] = [];
    acc[key].push(tx);
    return acc;
  }, {});
}

function groupByCategory(transactions) {
  return transactions.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});
}

function getMonthlyBalance(transactions, monthsBack = 6) {
  const now = new Date();
  const months = [];

  for (let i = monthsBack - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      key,
      month: date.toLocaleString(undefined, { month: 'short' }),
      income: 0,
      expense: 0,
      balance: 0
    });
  }

  const lookup = Object.fromEntries(months.map((m) => [m.key, m]));

  transactions.forEach((tx) => {
    const key = tx.date.slice(0, 7);
    if (!lookup[key]) return;
    if (tx.type === 'income') lookup[key].income += tx.amount;
    if (tx.type === 'expense') lookup[key].expense += tx.amount;
  });

  months.forEach((m) => {
    m.balance = m.income - m.expense;
  });

  return months;
}

function getMonthComparison(transactions) {
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonth = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

  let thisMonthExpense = 0;
  let lastMonthExpense = 0;

  transactions.forEach((tx) => {
    if (tx.type !== 'expense') return;
    const monthKey = tx.date.slice(0, 7);
    if (monthKey === thisMonth) thisMonthExpense += tx.amount;
    if (monthKey === prevMonth) lastMonthExpense += tx.amount;
  });

  return { thisMonthExpense, lastMonthExpense };
}

function countByType(type) {
  return state.transactions.filter((tx) => tx.type === type).length;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2
  }).format(amount || 0);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function monthKeyToLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { ...initialState };

  try {
    const parsed = JSON.parse(raw);
    return {
      ...initialState,
      ...parsed,
      transactions: Array.isArray(parsed.transactions) && parsed.transactions.length
        ? parsed.transactions
        : initialState.transactions
    };
  } catch {
    return { ...initialState };
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

async function syncFromMockApi(showSuccessToast = true) {
  el.syncMockApiBtn.disabled = true;
  const previousLabel = el.syncMockApiBtn.textContent;
  el.syncMockApiBtn.textContent = 'Syncing...';

  try {
    const data = await mockApi.fetchTransactions();
    state.transactions = data;
    persistState();
    if (showSuccessToast) showToast('Mock API sync completed.', 'success');
  } catch {
    showToast('Mock API sync failed.', 'warn');
  } finally {
    el.syncMockApiBtn.disabled = false;
    el.syncMockApiBtn.textContent = previousLabel;
  }
}

function exportTransactions(format) {
  const data = getFilteredAndSortedTransactions();
  if (!data.length) {
    showToast('No transactions to export for current filters.', 'warn');
    return;
  }

  if (format === 'json') {
    const json = JSON.stringify(data, null, 2);
    downloadFile(`transactions-${Date.now()}.json`, 'application/json', json);
    showToast('Exported JSON.', 'success');
    return;
  }

  const header = ['date', 'category', 'type', 'amount'];
  const rows = data.map((tx) => [tx.date, tx.category, tx.type, String(tx.amount)]);
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\n');

  downloadFile(`transactions-${Date.now()}.csv`, 'text/csv;charset=utf-8', csv);
  showToast('Exported CSV.', 'success');
}

function downloadFile(filename, mimeType, content) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function showToast(message, variant = 'info') {
  if (!el.toastStack) return;

  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.textContent = message;
  el.toastStack.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    window.setTimeout(() => toast.remove(), 180);
  }, 2000);
}
