import React, { useState } from 'react';
import { Plus, Search, Receipt } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Badge, Card } from '../components/ui/Elements';
import { AddExpenseModal } from '../components/modals/AddExpenseModal';
import { formatCurrency, filterExpensesByMonth } from '../utils/calc';
import { clsx } from 'clsx';

const categoryColors: Record<string, 'blue' | 'amber' | 'red' | 'green' | 'slate' | 'blue'> = {
  Fuel: 'blue',
  Maintenance: 'amber',
  Repair: 'red',
  Toll: 'slate',
  Insurance: 'green',
  Food: 'slate',
  Parking: 'slate',
  Other: 'slate',
};

export const Expenses: React.FC = () => {
  const { expenses, trips, trucks, selectedMonth } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [truckFilter, setTruckFilter] = useState('');
  const [viewAll, setViewAll] = useState(false);
  const [addModal, setAddModal] = useState(false);

  // Combine standalone expenses + trip-derived expenses
  const tripExpenses = trips.map(t => ({
    id: `trip-exp-${t.id}`,
    date: t.date,
    truckId: t.truckId,
    category: 'Fuel',
    description: `Trip: ${t.fromLocation} → ${t.destination} (${t.fuelLitres}L × ₹${t.fuelRate})`,
    amount: t.fuelAmount,
    notes: '',
    source: 'Trip',
  }));

  const allExpenses = [
    ...expenses.map(e => ({ ...e, source: 'Manual' })),
  ];

  const mExpenses = viewAll ? allExpenses : allExpenses.filter(e => e.date.startsWith(selectedMonth));

  const filtered = mExpenses.filter(e => {
    const truck = trucks.find(t => t.id === e.truckId);
    const matchSearch =
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      truck?.truckNumber.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'All' || e.category === catFilter;
    const matchTruck = !truckFilter || e.truckId === truckFilter;
    return matchSearch && matchCat && matchTruck;
  });

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  const total = sorted.reduce((s, e) => s + e.amount, 0);

  const categories = ['All', ...Array.from(new Set(allExpenses.map(e => e.category)))];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 outline-none"
        >
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={truckFilter}
          onChange={(e) => setTruckFilter(e.target.value)}
          className="px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 outline-none"
        >
          <option value="">All Trucks</option>
          {trucks.map(t => <option key={t.id} value={t.id}>{t.truckNumber}</option>)}
        </select>
        <button
          onClick={() => setViewAll(!viewAll)}
          className={clsx(
            'px-4 py-2 text-sm rounded-lg border font-medium transition-colors whitespace-nowrap',
            viewAll ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-300 text-slate-600'
          )}
        >
          {viewAll ? 'This Month' : 'All Time'}
        </button>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAddModal(true)}>Add Expense</Button>
      </div>

      <div className="flex gap-6 text-sm">
        <span className="text-slate-500">Showing: <b className="text-slate-800">{sorted.length}</b> records</span>
        <span className="text-slate-500">Total: <b className="text-red-600">{formatCurrency(total)}</b></span>
      </div>

      {sorted.length === 0 ? (
        <Card className="p-12 text-center">
          <Receipt size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No expenses found for this period.</p>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 font-medium border-b border-slate-100 bg-slate-50">
                  {['Date', 'Truck', 'Category', 'Description', 'Source', 'Amount'].map(h => (
                    <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sorted.map(exp => {
                  const truck = trucks.find(t => t.id === exp.truckId);
                  return (
                    <tr key={exp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{exp.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">{truck?.truckNumber || '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant={(categoryColors[exp.category] as 'green' | 'red' | 'amber' | 'blue' | 'slate') || 'slate'}>{exp.category}</Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">{exp.description}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs text-slate-400">{exp.source}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-red-600 whitespace-nowrap">{formatCurrency(exp.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                <tr>
                  <td colSpan={5} className="px-4 py-3 text-sm font-semibold text-slate-700">Total</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-red-700">{formatCurrency(total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      <AddExpenseModal open={addModal} onClose={() => setAddModal(false)} />
    </div>
  );
};
