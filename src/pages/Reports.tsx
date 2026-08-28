import React, { useState } from 'react';
import { Download, Printer, BarChart3, TrendingUp } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useStore } from '../store/useStore';
import { Card, Button, Badge } from '../components/ui/Elements';
import {
  calcMonthStats, getDailyKm, getMonthlyTrend, filterTripsByMonth,
  formatCurrency, monthLabel,
} from '../utils/calc';
import { clsx } from 'clsx';

const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#f97316', '#ec4899'];

const CustomTooltip: React.FC<{ active?: boolean; payload?: { value: number; name: string }[]; label?: string }> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-sm">
      <p className="font-medium text-slate-700 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-slate-600">
          {p.name}: <span className="font-semibold">{
            typeof p.value === 'number' && p.value > 10000
              ? formatCurrency(p.value)
              : p.value.toLocaleString('en-IN')
          }</span>
        </p>
      ))}
    </div>
  );
};

export const Reports: React.FC = () => {
  const { trucks, drivers, trips, expenses, selectedMonth } = useStore();
  const [sortBy, setSortBy] = useState<'km' | 'fuel' | 'expense'>('expense');

  const stats = calcMonthStats(trips, expenses, selectedMonth);
  const mTrips = filterTripsByMonth(trips, selectedMonth);
  const dailyKm = getDailyKm(trips, selectedMonth);
  const trend = getMonthlyTrend(trips, expenses, selectedMonth);

  const expensePie = [
    { name: 'Fuel', value: stats.fuelExpense },
    { name: 'Driver', value: stats.driverExpense },
    { name: 'Toll', value: stats.tollExpense },
    { name: 'Maintenance', value: stats.maintenanceExpense },
    { name: 'Food', value: stats.foodExpense },
    { name: 'Other', value: stats.otherExpense + stats.parkingExpense },
  ].filter(d => d.value > 0);

  // Truck-wise breakdown
  const truckStats = trucks.map(truck => {
    const tTrips = mTrips.filter(t => t.truckId === truck.id);
    const driver = drivers.find(d => d.truckId === truck.id);
    return {
      id: truck.id,
      number: truck.truckNumber,
      driver: driver?.name || '—',
      trips: tTrips.length,
      km: tTrips.reduce((s, t) => s + t.totalKm, 0),
      fuel: tTrips.reduce((s, t) => s + t.fuelLitres, 0),
      fuelCost: tTrips.reduce((s, t) => s + t.fuelAmount, 0),
      driverCost: tTrips.reduce((s, t) => s + t.driverPayment + t.driverAllowance, 0),
      other: tTrips.reduce((s, t) => s + t.toll + t.food + t.parking + t.otherExpense + t.maintenance, 0),
      total: tTrips.reduce((s, t) => s + t.totalExpense, 0),
    };
  }).filter(t => t.trips > 0).sort((a, b) => b[sortBy === 'km' ? 'km' : sortBy === 'fuel' ? 'fuel' : 'total'] - a[sortBy === 'km' ? 'km' : sortBy === 'fuel' ? 'fuel' : 'total']);

  const driverStats = drivers.map(driver => {
    const dTrips = mTrips.filter(t => t.driverId === driver.id);
    const truck = trucks.find(t => t.driverId === driver.id);
    return {
      id: driver.id,
      name: driver.name,
      truck: truck?.truckNumber || '—',
      trips: dTrips.length,
      km: dTrips.reduce((s, t) => s + t.totalKm, 0),
      payment: dTrips.reduce((s, t) => s + t.driverPayment + t.driverAllowance, 0),
    };
  }).filter(d => d.trips > 0).sort((a, b) => b.payment - a.payment);

  const truckBarData = truckStats.slice(0, 8).map(t => ({
    name: t.number.split('-').slice(-1)[0],
    expense: t.total,
    fuel: t.fuelCost,
  }));

  const expenseRatio = stats.revenue > 0 ? Math.round((stats.totalExpense / stats.revenue) * 100) : 0;

  const handleExport = () => {
    const rows = [
      ['FleetFlow Monthly Report - ' + monthLabel(selectedMonth)],
      ['Company: ABC Transport & Logistics'],
      [''],
      ['Summary'],
      ['Total KM', stats.totalKm.toLocaleString('en-IN')],
      ['Total Fuel (L)', stats.totalFuel.toLocaleString('en-IN')],
      ['Fuel Expense', formatCurrency(stats.fuelExpense)],
      ['Driver Payments', formatCurrency(stats.driverExpense)],
      ['Toll', formatCurrency(stats.tollExpense)],
      ['Maintenance', formatCurrency(stats.maintenanceExpense)],
      ['Other', formatCurrency(stats.otherExpense)],
      ['TOTAL EXPENSE', formatCurrency(stats.totalExpense)],
      [''],
      ['Truck Summary'],
      ['Truck', 'Driver', 'Trips', 'KM', 'Fuel(L)', 'Fuel Cost', 'Driver Cost', 'Other', 'Total'],
      ...truckStats.map(t => [t.number, t.driver, t.trips, t.km, t.fuel, formatCurrency(t.fuelCost), formatCurrency(t.driverCost), formatCurrency(t.other), formatCurrency(t.total)]),
    ];
    const csvContent = rows.map(r => Array.isArray(r) ? r.join(',') : r).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FleetFlow_Report_${selectedMonth}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">{monthLabel(selectedMonth)} Report</h2>
          <p className="text-sm text-slate-500">Complete monthly fleet summary</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<Printer size={16} />} onClick={() => window.print()}>Print Report</Button>
          <Button variant="primary" icon={<Download size={16} />} onClick={handleExport}>Export CSV</Button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="bg-[#0f1c2e] rounded-2xl p-6 text-white">
        <h3 className="text-sm font-semibold text-blue-300 uppercase tracking-wider mb-4">
          {monthLabel(selectedMonth)} — Financial Overview
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total KM', value: `${stats.totalKm.toLocaleString('en-IN')} KM`, sub: `${stats.tripCount} trips` },
            { label: 'Total Fuel', value: `${stats.totalFuel.toLocaleString('en-IN')} L`, sub: 'Diesel' },
            { label: 'Revenue (Est.)', value: formatCurrency(stats.revenue), sub: 'Estimated', green: true },
            { label: 'Net Balance', value: formatCurrency(stats.revenue - stats.totalExpense), sub: `Ratio ${expenseRatio}%`, green: stats.revenue > stats.totalExpense },
          ].map(({ label, value, sub, green }) => (
            <div key={label} className="bg-white/10 rounded-xl p-4">
              <p className="text-xs text-blue-300">{label}</p>
              <p className={`text-xl font-bold mt-0.5 ${green ? 'text-emerald-400' : 'text-white'}`}>{value}</p>
              <p className="text-xs text-blue-300/70 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Expense breakdown */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-4">
          {[
            { label: 'Fuel', value: stats.fuelExpense, color: '#3b82f6' },
            { label: 'Driver', value: stats.driverExpense, color: '#8b5cf6' },
            { label: 'Toll', value: stats.tollExpense, color: '#f59e0b' },
            { label: 'Maintenance', value: stats.maintenanceExpense, color: '#10b981' },
            { label: 'Food+Park', value: stats.foodExpense + stats.parkingExpense, color: '#f97316' },
            { label: 'Other', value: stats.otherExpense, color: '#ec4899' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white/5 rounded-lg p-3 text-center">
              <div className="w-2 h-2 rounded-full mx-auto mb-1" style={{ background: color }} />
              <p className="text-[11px] text-blue-200">{label}</p>
              <p className="text-xs font-semibold text-white mt-0.5">{formatCurrency(value)}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="text-blue-200 text-sm">TOTAL EXPENSE</span>
          <span className="text-3xl font-bold text-white">{formatCurrency(stats.totalExpense)}</span>
        </div>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Daily KM — {monthLabel(selectedMonth)}</h3>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={dailyKm} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="km" name="KM" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} animationDuration={800} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={210}>
            <PieChart>
              <Pie data={expensePie} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value" animationDuration={800}>
                {expensePie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: number, n: string) => [formatCurrency(v), n]} />
              <Legend formatter={(value, entry) => {
                const total = expensePie.reduce((s, d) => s + d.value, 0);
                const pct = total > 0 ? ((entry.payload as { value: number }).value / total * 100).toFixed(1) : '0';
                return <span className="text-xs">{value} ({pct}%)</span>;
              }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Truck-wise Expenses</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={truckBarData} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="expense" name="Total Expense" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="fuel" name="Fuel Cost" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Monthly Expense Trend</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={trend} margin={{ left: 0, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="expense" name="Expense" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Truck Summary Table */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="text-sm font-semibold text-slate-700">Truck-wise Monthly Summary</h3>
          <div className="flex gap-2">
            {(['km', 'fuel', 'expense'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={clsx(
                  'px-3 py-1 text-xs rounded-full font-medium border transition-colors',
                  sortBy === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-500 border-slate-300'
                )}
              >
                {s === 'km' ? 'By KM' : s === 'fuel' ? 'By Fuel' : 'By Expense'}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 font-medium border-b border-slate-100 bg-slate-50">
                {['Truck', 'Driver', 'Trips', 'KM', 'Fuel (L)', 'Fuel Cost', 'Driver Cost', 'Other', 'Total Expense'].map(h => (
                  <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {truckStats.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-8 text-slate-400">No data for this month.</td></tr>
              ) : truckStats.map(t => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">{t.number}</td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{t.driver}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{t.trips}</td>
                  <td className="px-4 py-3 text-right font-medium text-blue-700">{t.km.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{t.fuel.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-orange-600">{formatCurrency(t.fuelCost)}</td>
                  <td className="px-4 py-3 text-right text-violet-600">{formatCurrency(t.driverCost)}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(t.other)}</td>
                  <td className="px-4 py-3 text-right font-bold text-red-600">{formatCurrency(t.total)}</td>
                </tr>
              ))}
            </tbody>
            {truckStats.length > 0 && (
              <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                <tr>
                  <td colSpan={3} className="px-4 py-3 text-sm font-semibold text-slate-700">Total</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-blue-700">{truckStats.reduce((s,t)=>s+t.km,0).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-slate-700">{truckStats.reduce((s,t)=>s+t.fuel,0).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-orange-700">{formatCurrency(truckStats.reduce((s,t)=>s+t.fuelCost,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-violet-700">{formatCurrency(truckStats.reduce((s,t)=>s+t.driverCost,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-slate-700">{formatCurrency(truckStats.reduce((s,t)=>s+t.other,0))}</td>
                  <td className="px-4 py-3 text-right text-sm font-bold text-red-700">{formatCurrency(truckStats.reduce((s,t)=>s+t.total,0))}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      {/* Driver Summary Table */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Driver Payments Summary</h3>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 font-medium border-b border-slate-100 bg-slate-50">
                {['Driver', 'Truck', 'Trips', 'KM', 'Payment'].map(h => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {driverStats.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">No driver data for this month.</td></tr>
              ) : driverStats.map(d => (
                <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-700">{d.name}</td>
                  <td className="px-4 py-3 text-slate-500">{d.truck}</td>
                  <td className="px-4 py-3 text-center text-slate-700">{d.trips}</td>
                  <td className="px-4 py-3 text-right text-blue-700">{d.km.toLocaleString('en-IN')} KM</td>
                  <td className="px-4 py-3 text-right font-bold text-violet-600">{formatCurrency(d.payment)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
