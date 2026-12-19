# FinPulse · Control Financiero en React & TypeScript

**Demo en producción:** [https://finpulse-ts-iris.onrender.com/](https://finpulse-ts-iris.onrender.com/)

Aplicación SPA desarrollada con **React 18**, **TypeScript (strict mode)** y **Vite**, enfocada en el seguimiento de ingresos, gastos por categoría, cálculo de tasa de ahorro y exportación a CSV.

## Stack Técnico

- **Frontend:** React 18 + TypeScript 5 (`strict: true`)
- **Build:** Vite 6
- **Testing:** Vitest (tests unitarios de lógica financiera y exportación CSV)
- **CI:** GitHub Actions (test + typecheck + build automático en cada push)

## Funcionalidades

- Cálculo en tiempo real de balance neto, ingresos, gastos y tasa de ahorro.
- Desglose porcentual de gastos por categoría.
- Búsqueda y filtrado combinado por tipo y categoría.
- Persistencia local en `localStorage` y exportación a CSV con escape RFC-4180.

## Instalación y pruebas

```bash
npm install
npm test      # Ejecuta la suite de Vitest
npm run build # Verifica tipos con tsc y genera dist/
npm run dev   # Servidor local de desarrollo
```
