import React, { useState } from 'react';
import { Plus, Search, MapPin, Filter } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Badge, Card } from '../components/ui/Elements';
import { AddTripModal } from '../components/modals/AddTripModal';
import { formatCurrency, filterTripsByMonth } from '../utils/calc';
import { clsx } from 'clsx';

export const Trips: React.FC = () => {
  const { trips, trucks, drivers, selectedMonth } = useStore();
  const [search, setSearch] = useState('');
  const [truckFilter, setTruckFilter] = useState('');
  const [viewAll, setViewAll] = useState(false);
  const [addModal, setAddModal] = useState(false);

  const mTrips = viewAll ? trips : filterTripsByMonth(trips, selectedMonth);

  const filtered = mTrips.filter(t => {
    const truck = trucks.find(tr => tr.id === t.truckId);
    const driver = drivers.find(d => d.id === t.driverId);
    const matchSearch =
      truck?.truckNumber.toLowerCase().includes(search.toLowerCase()) ||
      driver?.name.toLowerCase().includes(search.toLowerCase()) ||
      t.fromLocation.toLowerCase().includes(search.toLowerCase()) ||
      t.destination.toLowerCase().includes(search.toLowerCase());
    const matchTruck = !truckFilter || t.truckId === truckFilter;
    return matchSearch && matchTruck;
  });

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  const totalKm = filtered.reduce((s, t) => s + t.totalKm, 0);
  const totalExpense = filtered.reduce((s, t) => s + t.totalExpense, 0);

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search truck, driver, or route..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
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
            'px-4 py-2 text-sm rounded-lg border font-medium transition-colors',
            viewAll ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
          )}
        >
          {viewAll ? 'This Month' : 'All Trips'}
        </button>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAddModal(true)}>Add Completed Trip</Button>
      </div>

      {/* Summary */}
      <div className="flex gap-6 text-sm">
        <span className="text-slate-500">Showing: <b className="text-slate-800">{sorted.length}</b> trips</span>
        <span className="text-slate-500">Total KM: <b className="text-blue-600">{totalKm.toLocaleString('en-IN')} KM</b></span>
        <span className="text-slate-500">Total Expense: <b className="text-red-600">{formatCurrency(totalExpense)}</b></span>
      </div>

      {/* Table */}
      {sorted.length === 0 ? (
        <Card className="p-12 text-center">
          <MapPin size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 mb-1">No trips recorded for this period.</p>
          <p className="text-slate-400 text-sm mb-4">After a truck returns, enter the trip details here.</p>
          <Button onClick={() => setAddModal(true)} icon={<Plus size={16} />}>Add Completed Trip</Button>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 font-medium border-b border-slate-100 bg-slate-50">
                  {['Date', 'Truck', 'Driver', 'Route', 'KM', 'Fuel', 'Fuel Cost', 'Driver', 'Toll', 'Total Expense'].map(h => (
                    <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sorted.map(trip => {
                  const truck = trucks.find(t => t.id === trip.truckId);
                  const driver = drivers.find(d => d.id === trip.driverId);
                  return (
                    <tr key={trip.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{trip.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">{truck?.truckNumber || '—'}</td>
                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{driver?.name || '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 text-slate-600">
                          <MapPin size={12} className="text-slate-400 shrink-0" />
                          {trip.fromLocation} → {trip.destination}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-700 font-medium whitespace-nowrap">{trip.totalKm.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-right text-slate-600 whitespace-nowrap">{trip.fuelLitres} L</td>
                      <td className="px-4 py-3 text-right text-orange-600 font-medium whitespace-nowrap">{formatCurrency(trip.fuelAmount)}</td>
                      <td className="px-4 py-3 text-right text-violet-600 whitespace-nowrap">{formatCurrency(trip.driverPayment + trip.driverAllowance)}</td>
                      <td className="px-4 py-3 text-right text-slate-600 whitespace-nowrap">{formatCurrency(trip.toll)}</td>
                      <td className="px-4 py-3 text-right font-bold text-red-600 whitespace-nowrap">{formatCurrency(trip.totalExpense)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-slate-700">Total</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-blue-700">{totalKm.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-slate-700">{filtered.reduce((s,t)=>s+t.fuelLitres,0)} L</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-orange-700">{formatCurrency(filtered.reduce((s,t)=>s+t.fuelAmount,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-violet-700">{formatCurrency(filtered.reduce((s,t)=>s+t.driverPayment+t.driverAllowance,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-slate-700">{formatCurrency(filtered.reduce((s,t)=>s+t.toll,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-red-700">{formatCurrency(totalExpense)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      )}

      <AddTripModal open={addModal} onClose={() => setAddModal(false)} />
    </div>
  );
};
