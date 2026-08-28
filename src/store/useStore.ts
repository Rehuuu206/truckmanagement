import { create } from 'zustand';
import type { Truck, Driver, Trip, Expense } from '../types';
import { mockTrucks, mockDrivers, mockTrips, mockExpenses } from '../data/mockData';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppState {
  trucks: Truck[];
  drivers: Driver[];
  trips: Trip[];
  expenses: Expense[];
  selectedMonth: string; // 'YYYY-MM'
  toasts: Toast[];
  sidebarOpen: boolean;

  // Actions
  addTruck: (truck: Omit<Truck, 'id'>) => void;
  updateTruck: (truck: Truck) => void;
  addDriver: (driver: Omit<Driver, 'id'>) => void;
  addTrip: (trip: Omit<Trip, 'id'>) => void;
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  setSelectedMonth: (month: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
}

let nextId = 1000;
const uid = () => `id-${nextId++}`;

export const useStore = create<AppState>((set) => ({
  trucks: mockTrucks,
  drivers: mockDrivers,
  trips: mockTrips,
  expenses: mockExpenses,
  selectedMonth: '2026-08',
  toasts: [],
  sidebarOpen: true,

  addTruck: (truckData) =>
    set((state) => ({
      trucks: [...state.trucks, { ...truckData, id: uid() }],
    })),

  updateTruck: (updated) =>
    set((state) => ({
      trucks: state.trucks.map((t) => (t.id === updated.id ? updated : t)),
    })),

  addDriver: (driverData) =>
    set((state) => ({
      drivers: [...state.drivers, { ...driverData, id: uid() }],
    })),

  addTrip: (tripData) =>
    set((state) => ({
      trips: [...state.trips, { ...tripData, id: uid() }],
    })),

  addExpense: (expenseData) =>
    set((state) => ({
      expenses: [...state.expenses, { ...expenseData, id: uid() }],
    })),

  setSelectedMonth: (month) => set({ selectedMonth: month }),

  showToast: (message, type = 'success') =>
    set((state) => {
      const id = uid();
      return { toasts: [...state.toasts, { id, message, type }] };
    }),

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
