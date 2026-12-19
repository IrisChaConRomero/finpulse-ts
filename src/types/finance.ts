export type TransactionType = 'income' | 'expense';

export type Category =
  | 'Salario'
  | 'Freelance'
  | 'Vivienda'
  | 'Alimentación'
  | 'Transporte'
  | 'Suscripciones'
  | 'Formación'
  | 'Ocio';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: Category;
  date: string; // YYYY-MM-DD
}

export interface CategoryBreakdown {
  category: Category;
  total: number;
  percentage: number;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
}
