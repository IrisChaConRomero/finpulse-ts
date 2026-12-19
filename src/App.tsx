import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { SEED_TRANSACTIONS } from './data/seed';
import { Category, Transaction, TransactionType } from './types/finance';
import {
  computeSummary,
  filterTransactions,
  formatCurrency,
  groupExpensesByCategory,
  toCsv,
} from './utils/finance';

const STORAGE_KEY = 'finpulse_transactions_v1';

const CATEGORIES: Category[] = [
  'Salario',
  'Freelance',
  'Vivienda',
  'Alimentación',
  'Transporte',
  'Suscripciones',
  'Formación',
  'Ocio',
];

export function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Transaction[]) : SEED_TRANSACTIONS;
    } catch {
      return SEED_TRANSACTIONS;
    }
  });

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<Category>('Alimentación');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const asciiRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    const el = asciiRef.current;
    if (!el) return;
    const COLS = 44;
    const ROWS = 18;
    const ramp = ' .:-=+*#%@';
    const canvas = document.createElement('canvas');
    canvas.width = COLS;
    canvas.height = ROWS;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, COLS, ROWS);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.save();
    ctx.scale(1, 0.55);
    ctx.font = `800 ${ROWS * 1.55}px system-ui, sans-serif`;
    ctx.fillText('</>', COLS / 2, (ROWS / 0.55) / 2 + 1);
    ctx.restore();

    const data = ctx.getImageData(0, 0, COLS, ROWS).data;
    const grid: number[][] = [];
    for (let y = 0; y < ROWS; y++) {
      const row: number[] = [];
      for (let x = 0; x < COLS; x++) row.push(data[(y * COLS + x) * 4] / 255);
      grid.push(row);
    }

    let raf = 0;
    let last = 0;
    const render = (t: number) => {
      if (t - last > 95) {
        last = t;
        let html = '';
        for (let y = 0; y < ROWS; y++) {
          for (let x = 0; x < COLS; x++) {
            const v = grid[y][x];
            if (v < 0.05) {
              html += Math.random() < 0.015 ? '<span class="warm">·</span>' : ' ';
              continue;
            }
            const wave = Math.sin((x + y * 1.6) * 0.2 - t * 0.003);
            const idx = Math.min(ramp.length - 1, Math.max(1, Math.round(v * (ramp.length - 1) - (wave > 0.85 ? 2 : 0))));
            const ch = Math.random() < 0.015 ? '01'[Math.floor(Math.random() * 2)] : ramp[idx];
            if (wave > 0.92) html += `<span class="hot">${ch}</span>`;
            else if (wave > 0.8) html += `<span class="warm">${ch}</span>`;
            else html += ch;
          }
          html += '\n';
        }
        el.innerHTML = html;
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // ignore storage quota errors
    }
  }, [transactions]);

  const summary = useMemo(() => computeSummary(transactions), [transactions]);
  const breakdown = useMemo(() => groupExpensesByCategory(transactions), [transactions]);
  const filtered = useMemo(
    () => filterTransactions(transactions, query, typeFilter, categoryFilter),
    [transactions, query, typeFilter, categoryFilter]
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return;

    const next: Transaction = {
      id: `tx-${Date.now()}`,
      title: title.trim(),
      amount: Math.round(parsedAmount * 100) / 100,
      type,
      category,
      date,
    };

    setTransactions((prev) => [next, ...prev]);
    setTitle('');
    setAmount('');
  }

  function handleDelete(id: string) {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }

  function handleExportCsv() {
    const csv = toCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'finpulse-movimientos.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="marquee" aria-label="Rótulo interactivo">
          <div className="marquee-track">
            <ul className="marquee-list">
              <li>React 18</li><li>TypeScript Strict</li><li>Vitest 5/5</li><li>Balance en tiempo real</li><li>Exportación CSV</li><li>CI/CD</li>
            </ul>
            <ul className="marquee-list" aria-hidden="true">
              <li>React 18</li><li>TypeScript Strict</li><li>Vitest 5/5</li><li>Balance en tiempo real</li><li>Exportación CSV</li><li>CI/CD</li>
            </ul>
          </div>
        </div>
        <div className="header-row">
          <div>
            <h1>FinPulse</h1>
            <p className="subtitle">Control financiero personal con analítica por categoría y exportación CSV.</p>
          </div>
          <button className="btn-secondary" onClick={handleExportCsv} type="button">
            Exportar CSV ({filtered.length})
          </button>
        </div>
      </header>

      <section className="kpi-grid" aria-label="Resumen financiero">
        <article className="kpi-card">
          <span>Balance neto</span>
          <strong className={summary.balance >= 0 ? 'pos' : 'neg'}>
            {formatCurrency(summary.balance)}
          </strong>
        </article>
        <article className="kpi-card">
          <span>Ingresos</span>
          <strong className="pos">{formatCurrency(summary.totalIncome)}</strong>
        </article>
        <article className="kpi-card">
          <span>Gastos</span>
          <strong className="neg">{formatCurrency(summary.totalExpenses)}</strong>
        </article>
        <article className="kpi-card">
          <span>Tasa de ahorro</span>
          <strong>{summary.savingsRate}%</strong>
        </article>
      </section>

      <main className="layout">
        <section className="panel">
          <h2>Nuevo movimiento</h2>
          <form className="tx-form" onSubmit={handleSubmit}>
            <label>
              Concepto
              <input
                type="text"
                placeholder="Ej. Nómina, Alquiler, Supermercado..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </label>
            <div className="row">
              <label>
                Importe (€)
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </label>
              <label>
                Tipo
                <select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
                  <option value="expense">Gasto</option>
                  <option value="income">Ingreso</option>
                </select>
              </label>
            </div>
            <div className="row">
              <label>
                Categoría
                <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label>
                Fecha
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              </label>
            </div>
            <button className="btn-primary" type="submit">Añadir movimiento</button>
          </form>

          <h2 className="mt">Distribución de gastos</h2>
          {breakdown.length === 0 ? (
            <p className="empty">No hay gastos registrados todavía.</p>
          ) : (
            <ul className="breakdown">
              {breakdown.map((item) => (
                <li key={item.category}>
                  <div className="breakdown-top">
                    <span>{item.category}</span>
                    <span>{formatCurrency(item.total)} ({item.percentage}%)</span>
                  </div>
                  <div className="bar-bg">
                    <div className="bar-fill" style={{ width: `${item.percentage}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Movimientos</h2>
            <div className="filters">
              <input
                type="search"
                placeholder="Buscar..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Buscar movimientos"
              />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
                aria-label="Filtrar por tipo"
              >
                <option value="all">Todos</option>
                <option value="income">Ingresos</option>
                <option value="expense">Gastos</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | Category)}
                aria-label="Filtrar por categoría"
              >
                <option value="all">Todas las categorías</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="empty">No hay movimientos que coincidan con el filtro.</p>
          ) : (
            <ul className="tx-list">
              {filtered.map((tx) => (
                <li key={tx.id} className="tx-item">
                  <div>
                    <strong>{tx.title}</strong>
                    <span className="tx-meta">{tx.category} · {tx.date}</span>
                  </div>
                  <div className="tx-right">
                    <span className={tx.type === 'income' ? 'pos' : 'neg'}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </span>
                    <button
                      type="button"
                      className="btn-del"
                      onClick={() => handleDelete(tx.id)}
                      aria-label={`Eliminar ${tx.title}`}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="ascii-footer">
        <div>
          <span className="badge">Iris Chacón · Full Stack Developer</span>
          <h3>FinPulse TS en producción</h3>
          <p>Pasa el cursor por el rótulo superior para pausarlo o explora el código fuente en GitHub.</p>
          <a href="https://github.com/IrisChaConRomero/finpulse-ts" target="_blank" rel="noopener noreferrer" className="btn-primary inline-btn">
            Ver repositorio en GitHub &rarr;
          </a>
        </div>
        <pre className="ascii" ref={asciiRef} aria-hidden="true" />
      </footer>
    </div>
  );
}
export default App;
