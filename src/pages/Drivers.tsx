import React, { useState } from 'react';
import { Plus, Search, User, Phone, Truck, MapPin } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Badge, Card } from '../components/ui/Elements';
import { AddDriverModal } from '../components/modals/AddDriverModal';
import { formatCurrency, filterTripsByMonth } from '../utils/calc';
import { clsx } from 'clsx';

export const Drivers: React.FC = () => {
  const { drivers, trucks, trips, selectedMonth } = useStore();
  const [search, setSearch] = useState('');
  const [addModal, setAddModal] = useState(false);

  const mTrips = filterTripsByMonth(trips, selectedMonth);

  const filtered = drivers.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.phone.includes(search)
  );

  const getDriverStats = (driverId: string) => {
    const dTrips = mTrips.filter(t => t.driverId === driverId);
    return {
      trips: dTrips.length,
      km: dTrips.reduce((s, t) => s + t.totalKm, 0),
      payment: dTrips.reduce((s, t) => s + t.driverPayment + t.driverAllowance, 0),
    };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by driver name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAddModal(true)}>Add Driver</Button>
      </div>

      <p className="text-sm text-slate-500">
        {filtered.length} driver{filtered.length !== 1 ? 's' : ''} · {drivers.filter(d => d.status === 'Active').length} Active
      </p>

      {filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <User size={40} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No drivers found.</p>
          <Button className="mt-4" onClick={() => setAddModal(true)} icon={<Plus size={16} />}>Add Driver</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((driver, i) => {
            const truck = trucks.find(t => t.driverId === driver.id || t.id === driver.truckId);
            const stats = getDriverStats(driver.id);
            return (
              <Card
                key={driver.id}
                className="p-5 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 animate-fade-in"
                style={{ animationDelay: `${i * 40}ms` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-violet-700">
                        {driver.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">{driver.name}</p>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Phone size={10} />
                        {driver.phone}
                      </div>
                    </div>
                  </div>
                  <Badge variant={driver.status === 'Active' ? 'green' : 'red'}>{driver.status}</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-[11px] text-slate-400">Trips</p>
                    <p className="text-base font-bold text-slate-700">{stats.trips}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-[11px] text-slate-400">KM</p>
                    <p className="text-sm font-bold text-slate-700">{stats.km.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-2 text-center">
                    <p className="text-[11px] text-slate-400">Payment</p>
                    <p className="text-sm font-bold text-violet-700">{formatCurrency(stats.payment)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <Truck size={12} />
                  <span>{truck?.truckNumber || 'No truck assigned'}</span>
                  <span className="ml-auto">Salary: {formatCurrency(driver.salary)}/mo</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddDriverModal open={addModal} onClose={() => setAddModal(false)} />
    </div>
  );
};
