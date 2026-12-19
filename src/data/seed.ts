import { Transaction } from '../types/finance';

export const SEED_TRANSACTIONS: Transaction[] = [
  { id: 'tx-1', title: 'Nómina Desarrolladora Full Stack', amount: 2450, type: 'income', category: 'Salario', date: '2026-11-01' },
  { id: 'tx-2', title: 'Alquiler piso', amount: 740, type: 'expense', category: 'Vivienda', date: '2026-11-02' },
  { id: 'tx-3', title: 'Compra semanal', amount: 185.4, type: 'expense', category: 'Alimentación', date: '2026-11-04' },
  { id: 'tx-4', title: 'API Django para cliente', amount: 480, type: 'income', category: 'Freelance', date: '2026-11-08' },
  { id: 'tx-5', title: 'Cloud & Dominio', amount: 24.9, type: 'expense', category: 'Suscripciones', date: '2026-11-10' },
  { id: 'tx-6', title: 'Abono transporte', amount: 42, type: 'expense', category: 'Transporte', date: '2026-11-11' },
  { id: 'tx-7', title: 'Curso Arquitectura Python', amount: 59, type: 'expense', category: 'Formación', date: '2026-11-14' },
];
