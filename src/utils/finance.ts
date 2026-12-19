import { Category, CategoryBreakdown, FinanceSummary, Transaction } from '../types/finance';

export function computeSummary(transactions: readonly Transaction[]): FinanceSummary {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpenses += tx.amount;
    }
  }

  const balance = totalIncome - totalExpenses;
  const savingsRate =
    totalIncome > 0 ? Math.max(0, Math.round((balance / totalIncome) * 1000) / 10) : 0;

  return {
    totalIncome: roundCents(totalIncome),
    totalExpenses: roundCents(totalExpenses),
    balance: roundCents(balance),
    savingsRate,
  };
}

export function groupExpensesByCategory(
  transactions: readonly Transaction[]
): CategoryBreakdown[] {
  const totals = new Map<Category, number>();
  let grandTotal = 0;

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    totals.set(tx.category, (totals.get(tx.category) ?? 0) + tx.amount);
    grandTotal += tx.amount;
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .map(([category, total]) => ({
      category,
      total: roundCents(total),
      percentage: Math.round((total / grandTotal) * 1000) / 10,
    }))
    .sort((a, b) => b.total - a.total);
}

export function filterTransactions(
  transactions: readonly Transaction[],
  query: string,
  typeFilter: 'all' | 'income' | 'expense',
  categoryFilter: 'all' | Category
): Transaction[] {
  const normalized = query.trim().toLowerCase();

  return transactions.filter((tx) => {
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
    if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
    if (!normalized) return true;
    return (
      tx.title.toLowerCase().includes(normalized) ||
      tx.category.toLowerCase().includes(normalized)
    );
  });
}

export function toCsv(transactions: readonly Transaction[]): string {
  const header = 'id,fecha,concepto,categoria,tipo,importe';
  const rows = transactions.map((tx) => {
    const safeTitle = `"${tx.title.replace(/"/g, '""')}"`;
    return `${tx.id},${tx.date},${safeTitle},${tx.category},${tx.type},${tx.amount.toFixed(2)}`;
  });
  return [header, ...rows].join('\n');
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
}

function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}
