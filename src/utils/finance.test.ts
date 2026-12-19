import { describe, expect, it } from 'vitest';
import {
  computeSummary,
  filterTransactions,
  groupExpensesByCategory,
  toCsv,
} from './finance';
import { Transaction } from '../types/finance';

const sample: Transaction[] = [
  { id: '1', title: 'Nómina mensual', amount: 2400, type: 'income', category: 'Salario', date: '2026-11-01' },
  { id: '2', title: 'Alquiler', amount: 750, type: 'expense', category: 'Vivienda', date: '2026-11-02' },
  { id: '3', title: 'Supermercado', amount: 250, type: 'expense', category: 'Alimentación', date: '2026-11-05' },
  { id: '4', title: 'Proyecto freelance', amount: 600, type: 'income', category: 'Freelance', date: '2026-11-10' },
];

describe('computeSummary', () => {
  it('calculates income, expenses, balance and savings rate', () => {
    const result = computeSummary(sample);
    expect(result.totalIncome).toBe(3000);
    expect(result.totalExpenses).toBe(1000);
    expect(result.balance).toBe(2000);
    expect(result.savingsRate).toBe(66.7);
  });

  it('handles empty list safely', () => {
    expect(computeSummary([])).toEqual({
      totalIncome: 0,
      totalExpenses: 0,
      balance: 0,
      savingsRate: 0,
    });
  });
});

describe('groupExpensesByCategory', () => {
  it('groups and sorts expenses descending by amount', () => {
    const breakdown = groupExpensesByCategory(sample);
    expect(breakdown).toEqual([
      { category: 'Vivienda', total: 750, percentage: 75 },
      { category: 'Alimentación', total: 250, percentage: 25 },
    ]);
  });
});

describe('filterTransactions', () => {
  it('filters by query, type and category', () => {
    expect(filterTransactions(sample, 'nómina', 'all', 'all')).toHaveLength(1);
    expect(filterTransactions(sample, '', 'expense', 'Vivienda')).toHaveLength(1);
    expect(filterTransactions(sample, '', 'income', 'Vivienda')).toHaveLength(0);
  });
});

describe('toCsv', () => {
  it('exports valid CSV with escaped quotes', () => {
    const csv = toCsv([
      { id: '9', title: 'Libro "Clean Code"', amount: 35.5, type: 'expense', category: 'Formación', date: '2026-11-12' },
    ]);
    expect(csv).toContain('9,2026-11-12,"Libro ""Clean Code""",Formación,expense,35.50');
  });
});
