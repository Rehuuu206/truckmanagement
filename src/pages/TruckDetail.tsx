import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck as TruckIcon, User, Fuel, MapPin, Calendar } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';
import { useStore } from '../store/useStore';
import { Card, Button, Badge } from '../components/ui/Elements';
import { StatRow } from '../components/ui/KpiCard';
import { formatCurrency, filterTripsByMonth, getDailyKm } from '../utils/calc';

export const TruckDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trucks, drivers, trips, selectedMonth } = useStore();

  const truck = trucks.find(t => t.id === id);
  if (!truck) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <p className="text-slate-500 mb-4">Truck not found.</p>
        <Button onClick={() => navigate('/trucks')}>Back to Trucks</Button>
      </div>
    </div>
  );

  const driver = drivers.find(d => d.truckId === truck.id);
  const allTruckTrips = trips.filter(t => t.truckId === truck.id);
  const monthTrips = filterTripsByMonth(allTruckTrips, selectedMonth);

  const stats = {
    trips: monthTrips.length,
    km: monthTrips.reduce((s, t) => s + t.totalKm, 0),
    fuel: monthTrips.reduce((s, t) => s + t.fuelLitres, 0),
    fuelCost: monthTrips.reduce((s, t) => s + t.fuelAmount, 0),
    driverCost: monthTrips.reduce((s, t) => s + t.driverPayment + t.driverAllowance, 0),
    maintenance: monthTrips.reduce((s, t) => s + t.maintenance, 0),
    other: monthTrips.reduce((s, t) => s + t.toll + t.food + t.parking + t.otherExpense, 0),
    totalExpense: monthTrips.reduce((s, t) => s + t.totalExpense, 0),
  };
  const mileage = stats.fuel > 0 ? (stats.km / stats.fuel).toFixed(2) : '—';

  // Daily KM chart for this truck
  const [y, m] = selectedMonth.split('-').map(Number);
  const days = new Date(y, m, 0).getDate();
  const dailyData = Array.from({ length: days }, (_, i) => {
    const day = `${selectedMonth}-${String(i + 1).padStart(2, '0')}`;
    const km = monthTrips.filter(t => t.date === day).reduce((s, t) => s + t.totalKm, 0);
    return { day: String(i + 1), km };
  });

  const statusColors: Record<string, 'green' | 'amber' | 'red'> = {
    Active: 'green', Maintenance: 'amber', Inactive: 'red',
  };

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/trucks')}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Trucks
      </button>

      {/* Truck header */}
      <div className="bg-[#0f1c2e] rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center">
              <TruckIcon size={28} className="text-blue-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{truck.truckNumber}</h2>
              <p className="text-blue-300">{truck.model} · {truck.type}</p>
            </div>
          </div>
          <Badge variant={statusColors[truck.status]}>{truck.status}</Badge>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {[
            { label: 'Fuel Type', value: truck.fuelType, icon: <Fuel size={14} /> },
            { label: 'Driver', value: driver?.name || 'Unassigned', icon: <User size={14} /> },
            { label: 'Odometer', value: `${truck.currentOdometer.toLocaleString('en-IN')} KM`, icon: <MapPin size={14} /> },
            { label: 'Mileage', value: `${mileage} KM/L`, icon: <Calendar size={14} /> },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white/10 rounded-xl p-3">
              <div className="flex items-center gap-1.5 text-blue-300 text-xs mb-1">{icon}{label}</div>
              <p className="text-white font-semibold text-sm">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Trips', value: stats.trips, sub: 'this month' },
          { label: 'Total KM', value: `${stats.km.toLocaleString('en-IN')} KM`, sub: 'this month' },
          { label: 'Fuel Used', value: `${stats.fuel.toLocaleString('en-IN')} L`, sub: 'this month' },
          { label: 'Total Expense', value: formatCurrency(stats.totalExpense), sub: 'this month', red: true },
        ].map(({ label, value, sub, red }) => (
          <Card key={label} className="p-4 text-center">
            <p className="text-xs text-slate-400">{label}</p>
            <p className={`text-xl font-bold mt-0.5 ${red ? 'text-red-600' : 'text-slate-800'}`}>{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense breakdown */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Expense Breakdown</h3>
          <StatRow label="Fuel Cost" value={formatCurrency(stats.fuelCost)} valueClass="text-orange-600" />
          <StatRow label="Driver Cost" value={formatCurrency(stats.driverCost)} valueClass="text-violet-600" />
          <StatRow label="Maintenance" value={formatCurrency(stats.maintenance)} valueClass="text-amber-600" />
          <StatRow label="Operating" value={formatCurrency(stats.other)} />
          <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between">
            <span className="text-sm font-semibold text-slate-700">Total</span>
            <span className="text-sm font-bold text-red-600">{formatCurrency(stats.totalExpense)}</span>
          </div>
        </Card>

        {/* Daily KM chart */}
        <Card className="p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Daily KM This Month</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={dailyData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip formatter={(v: number) => [`${v} KM`, 'KM']} />
              <Line type="monotone" dataKey="km" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Trip history */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Trip History (This Month)</h3>
        {monthTrips.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-8">No trips recorded this month.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 font-medium border-b border-slate-100">
                  <th className="pb-2 pr-4">Date</th>
                  <th className="pb-2 pr-4">Route</th>
                  <th className="pb-2 pr-4 text-right">KM</th>
                  <th className="pb-2 pr-4 text-right">Fuel</th>
                  <th className="pb-2 text-right">Expense</th>
                </tr>
              </thead>
              <tbody>
                {[...monthTrips].sort((a, b) => b.date.localeCompare(a.date)).map(trip => (
                  <tr key={trip.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 pr-4 text-slate-500">{trip.date}</td>
                    <td className="py-2.5 pr-4 font-medium text-slate-700">{trip.fromLocation} → {trip.destination}</td>
                    <td className="py-2.5 pr-4 text-right text-slate-600">{trip.totalKm} KM</td>
                    <td className="py-2.5 pr-4 text-right text-slate-600">{trip.fuelLitres} L</td>
                    <td className="py-2.5 text-right font-semibold text-red-600">{formatCurrency(trip.totalExpense)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
