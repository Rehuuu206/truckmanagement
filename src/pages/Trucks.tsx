import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Truck as TruckIcon, Fuel, MapPin, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Badge, Card } from '../components/ui/Elements';
import { AddTruckModal } from '../components/modals/AddTruckModal';
import { formatCurrency, filterTripsByMonth } from '../utils/calc';
import { clsx } from 'clsx';

export const Trucks: React.FC = () => {
  const { trucks, drivers, trips, selectedMonth } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addModal, setAddModal] = useState(false);
  const navigate = useNavigate();

  const filtered = trucks.filter(t => {
    const matchSearch = t.truckNumber.toLowerCase().includes(search.toLowerCase()) ||
      t.model.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const mTrips = filterTripsByMonth(trips, selectedMonth);

  const getTruckStats = (truckId: string) => {
    const tTrips = mTrips.filter(t => t.truckId === truckId);
    return {
      trips: tTrips.length,
      km: tTrips.reduce((s, t) => s + t.totalKm, 0),
      fuel: tTrips.reduce((s, t) => s + t.fuelLitres, 0),
      expense: tTrips.reduce((s, t) => s + t.totalExpense, 0),
    };
  };

  const statusColors: Record<string, 'green' | 'amber' | 'red'> = {
    Active: 'green',
    Maintenance: 'amber',
    Inactive: 'red',
  };

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by truck number or model..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['All', 'Active', 'Maintenance', 'Inactive'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={clsx(
                'px-3 py-2 text-sm rounded-lg font-medium transition-colors border',
                statusFilter === s
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
              )}
            >
              {s}
            </button>
          ))}
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAddModal(true)}>Add Truck</Button>
      </div>

      {/* Summary pills */}
      <div className="flex gap-4 text-sm">
        <span className="text-slate-500">Total: <b className="text-slate-800">{trucks.length}</b></span>
        <span className="text-slate-500">Active: <b className="text-emerald-600">{trucks.filter(t => t.status === 'Active').length}</b></span>
        <span className="text-slate-500">In Maintenance: <b className="text-amber-600">{trucks.filter(t => t.status === 'Maintenance').length}</b></span>
      </div>

      {/* Truck Cards */}
      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <TruckIcon size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No trucks found.</p>
          <Button className="mt-4" onClick={() => setAddModal(true)} icon={<Plus size={16} />}>Add Truck</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((truck, i) => {
            const driver = drivers.find(d => d.truckId === truck.id);
            const stats = getTruckStats(truck.id);
            return (
              <Card
                key={truck.id}
                className="p-5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer animate-fade-in"
                style={{ animationDelay: `${i * 40}ms` } as React.CSSProperties}
                onClick={() => navigate(`/trucks/${truck.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                      <TruckIcon size={20} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{truck.truckNumber}</p>
                      <p className="text-xs text-slate-400">{truck.model}</p>
                    </div>
                  </div>
                  <Badge variant={statusColors[truck.status] || 'slate'}>{truck.status}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-lg p-2.5 text-center">
                    <p className="text-[11px] text-slate-400">Trips</p>
                    <p className="text-base font-bold text-slate-700">{stats.trips}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5 text-center">
                    <p className="text-[11px] text-slate-400">Total KM</p>
                    <p className="text-base font-bold text-slate-700">{stats.km.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5 text-center">
                    <p className="text-[11px] text-slate-400">Fuel Used</p>
                    <p className="text-base font-bold text-slate-700">{stats.fuel.toLocaleString('en-IN')} L</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2.5 text-center">
                    <p className="text-[11px] text-slate-400">Expense</p>
                    <p className="text-sm font-bold text-red-600">{formatCurrency(stats.expense)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1">
                    <Fuel size={12} />
                    <span>{truck.fuelType} · {truck.type}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={12} />
                    <span>{driver?.name || 'Unassigned'}</span>
                  </div>
                  <ChevronRight size={14} className="text-slate-300" />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddTruckModal open={addModal} onClose={() => setAddModal(false)} />
    </div>
  );
};
