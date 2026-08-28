import type { Trip, Expense } from '../types';

export const fmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const fmtNum = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export function formatCurrency(amount: number): string {
  return fmt.format(amount);
}

export function formatNumber(n: number): string {
  return fmtNum.format(n);
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}

export function tripMonth(trip: Trip): string {
  return trip.date.substring(0, 7);
}

export function expenseMonth(exp: Expense): string {
  return exp.date.substring(0, 7);
}

export function filterTripsByMonth(trips: Trip[], month: string): Trip[] {
  return trips.filter((t) => tripMonth(t) === month);
}

export function filterExpensesByMonth(expenses: Expense[], month: string): Expense[] {
  return expenses.filter((e) => expenseMonth(e) === month);
}

// Aggregate trip-based expenses for a month
export interface MonthStats {
  totalKm: number;
  totalFuel: number;
  fuelExpense: number;
  driverExpense: number;
  tollExpense: number;
  foodExpense: number;
  parkingExpense: number;
  maintenanceExpense: number;
  otherExpense: number;
  totalExpense: number;
  tripCount: number;
  revenue: number;
}

export function calcMonthStats(trips: Trip[], expenses: Expense[], month: string): MonthStats {
  const mTrips = filterTripsByMonth(trips, month);
  const mExp = filterExpensesByMonth(expenses, month);

  const totalKm = mTrips.reduce((s, t) => s + t.totalKm, 0);
  const totalFuel = mTrips.reduce((s, t) => s + t.fuelLitres, 0);
  const fuelExpense = mTrips.reduce((s, t) => s + t.fuelAmount, 0)
    + mExp.filter(e => e.category === 'Fuel').reduce((s, e) => s + e.amount, 0);
  const driverExpense = mTrips.reduce((s, t) => s + t.driverPayment + t.driverAllowance, 0);
  const tollExpense = mTrips.reduce((s, t) => s + t.toll, 0)
    + mExp.filter(e => e.category === 'Toll').reduce((s, e) => s + e.amount, 0);
  const foodExpense = mTrips.reduce((s, t) => s + t.food, 0);
  const parkingExpense = mTrips.reduce((s, t) => s + t.parking, 0);
  const maintenanceExpense = mTrips.reduce((s, t) => s + t.maintenance, 0)
    + mExp.filter(e => ['Maintenance', 'Repair'].includes(e.category)).reduce((s, e) => s + e.amount, 0);
  const otherExpense = mTrips.reduce((s, t) => s + t.otherExpense, 0)
    + mExp.filter(e => ['Other', 'Insurance'].includes(e.category)).reduce((s, e) => s + e.amount, 0);

  const totalExpense = fuelExpense + driverExpense + tollExpense + foodExpense + parkingExpense + maintenanceExpense + otherExpense;

  // Mock revenue (not in spec as mandatory, show estimated)
  const revenue = Math.round(totalExpense * 1.39);

  return {
    totalKm,
    totalFuel,
    fuelExpense,
    driverExpense,
    tollExpense,
    foodExpense,
    parkingExpense,
    maintenanceExpense,
    otherExpense,
    totalExpense,
    tripCount: mTrips.length,
    revenue,
  };
}

export function getDailyKm(trips: Trip[], month: string): { day: string; km: number }[] {
  const [y, m] = month.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const mTrips = filterTripsByMonth(trips, month);

  return Array.from({ length: days }, (_, i) => {
    const day = `${String(i + 1).padStart(2, '0')}`;
    const dateStr = `${month}-${day}`;
    const km = mTrips.filter(t => t.date === dateStr).reduce((s, t) => s + t.totalKm, 0);
    return { day: String(i + 1), km };
  });
}

export function getMonthlyTrend(trips: Trip[], expenses: Expense[], baseMonth: string): { month: string; expense: number; label: string }[] {
  const [y, m] = baseMonth.split('-').map(Number);
  return Array.from({ length: 6 }, (_, i) => {
    const mm = m - 5 + i;
    const yy = mm <= 0 ? y - 1 : y;
    const adj = mm <= 0 ? mm + 12 : mm;
    const key = `${yy}-${String(adj).padStart(2, '0')}`;
    const stats = calcMonthStats(trips, expenses, key);
    const label = new Date(yy, adj - 1, 1).toLocaleString('en-IN', { month: 'short' });
    return { month: key, expense: stats.totalExpense, label };
  });
}
