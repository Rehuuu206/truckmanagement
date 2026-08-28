import React, { useState } from 'react';
import {
  Truck, Users, Route, Fuel, IndianRupee,
  TrendingUp, TrendingDown, AlertTriangle, Plus,
  MapPin, Calendar, ArrowRight, Lightbulb,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useStore } from '../store/useStore';
import { KpiCard } from '../components/ui/KpiCard';
import { Card } from '../components/ui/Elements';
import { Badge } from '../components/ui/Elements';
import { Button } from '../components/ui/Elements';
import { AddTripModal } from '../components/modals/AddTripModal';
import { AddTruckModal } from '../components/modals/AddTruckModal';
import { AddDriverModal } from '../components/modals/AddDriverModal';
import { AddExpenseModal } from '../components/modals/AddExpenseModal';
import {
  calcMonthStats, getDailyKm, getMonthlyTrend,
  formatCurrency, filterTripsByMonth, filterExpensesByMonth,
} from '../utils/calc';

const EXPENSE_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#f97316', '#ec4899'];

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

export const Dashboard: React.FC = () => {
  const { trucks, drivers, trips, expenses, selectedMonth } = useStore();
  const [addTrip, setAddTrip] = useState(false);
  const [addTruck, setAddTruck] = useState(false);
  const [addDriver, setAddDriver] = useState(false);
  const [addExpense, setAddExpense] = useState(false);

  const stats = calcMonthStats(trips, expenses, selectedMonth);
  const mTrips = filterTripsByMonth(trips, selectedMonth);
  const mExpenses = filterExpensesByMonth(expenses, selectedMonth);
  const dailyKm = getDailyKm(trips, selectedMonth);
  const monthlyTrend = getMonthlyTrend(trips, expenses, selectedMonth);
  const activeTrips = mTrips.length;
  const activeTrucks = trucks.filter(t => t.status === 'Active').length;

  const expensePie = [
    { name: 'Fuel', value: stats.fuelExpense },
    { name: 'Driver', value: stats.driverExpense },
    { name: 'Toll', value: stats.tollExpense },
    { name: 'Maintenance', value: stats.maintenanceExpense },
    { name: 'Food', value: stats.foodExpense },
    { name: 'Other', value: stats.otherExpense + stats.parkingExpense },
  ].filter(d => d.value > 0);

  const recentTrips = [...trips]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const recentExpenses = [...expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  // Insights
  const truckKmMap: Record<string, number> = {};
  mTrips.forEach(t => { truckKmMap[t.truckId] = (truckKmMap[t.truckId] || 0) + t.totalKm; });
  const topTruckId = Object.entries(truckKmMap).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topTruck = trucks.find(t => t.id === topTruckId);
  const avgMileage = stats.totalFuel > 0 ? (stats.totalKm / stats.totalFuel).toFixed(1) : '—';
  const fuelPct = stats.totalExpense > 0 ? ((stats.fuelExpense / stats.totalExpense) * 100).toFixed(1) : '0';
  const driverTripMap: Record<string, number> = {};
  mTrips.forEach(t => { driverTripMap[t.driverId] = (driverTripMap[t.driverId] || 0) + 1; });
  const topDriverId = Object.entries(driverTripMap).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topDriver = drivers.find(d => d.id === topDriverId);
  const expenseRatio = stats.revenue > 0 ? Math.round((stats.totalExpense / stats.revenue) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" icon={<Plus size={16} />} onClick={() => setAddTrip(true)}>Add Completed Trip</Button>
        <Button variant="outline" icon={<Plus size={16} />} onClick={() => setAddExpense(true)}>Add Expense</Button>
        <Button variant="outline" icon={<Plus size={16} />} onClick={() => setAddTruck(true)}>Add Truck</Button>
        <Button variant="outline" icon={<Plus size={16} />} onClick={() => setAddDriver(true)}>Add Driver</Button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Trucks"
          value={trucks.length}
          subtitle={`${activeTrucks} Active · ${trucks.length - activeTrucks} Inactive`}
          icon={<Truck size={20} className="text-blue-600" />}
          iconBg="bg-blue-50"
          delay={0}
        />
        <KpiCard
          title="Total Trips"
          value={activeTrips}
          subtitle="This month"
          icon={<Route size={20} className="text-violet-600" />}
          iconBg="bg-violet-50"
          trend="up"
          trendValue="+12%"
          delay={80}
        />
        <KpiCard
          title="Total KM"
          value={`${stats.totalKm.toLocaleString('en-IN')} KM`}
          subtitle="This month"
          icon={<TrendingUp size={20} className="text-emerald-600" />}
          iconBg="bg-emerald-50"
          delay={160}
        />
        <KpiCard
          title="Total Fuel"
          value={`${stats.totalFuel.toLocaleString('en-IN')} L`}
          subtitle="This month"
          icon={<Fuel size={20} className="text-orange-600" />}
          iconBg="bg-orange-50"
          delay={240}
        />
        <KpiCard
          title="Total Expenses"
          value={`₹${stats.totalExpense.toLocaleString('en-IN')}`}
          subtitle="This month"
          icon={<IndianRupee size={20} className="text-red-600" />}
          iconBg="bg-red-50"
          trend="up"
          trendValue="+7%"
          delay={320}
        />
        <KpiCard
          title="Driver Payments"
          value={`₹${stats.driverExpense.toLocaleString('en-IN')}`}
          subtitle="This month"
          icon={<Users size={20} className="text-purple-600" />}
          iconBg="bg-purple-50"
          delay={400}
        />
        <KpiCard
          title="Fuel Expense"
          value={`₹${stats.fuelExpense.toLocaleString('en-IN')}`}
          subtitle="This month"
          icon={<Fuel size={20} className="text-amber-600" />}
          iconBg="bg-amber-50"
          delay={480}
        />
        <KpiCard
          title="Maintenance"
          value={`₹${stats.maintenanceExpense.toLocaleString('en-IN')}`}
          subtitle="This month"
          icon={<AlertTriangle size={20} className="text-slate-500" />}
          iconBg="bg-slate-50"
          delay={560}
        />
      </div>

      {/* Financial Summary + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Summary */}
        <Card className="lg:col-span-1 p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Financial Overview</h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500">Revenue (Est.)</span>
              <span className="text-sm font-semibold text-emerald-600">{formatCurrency(stats.revenue)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500">Total Expenses</span>
              <span className="text-sm font-semibold text-red-600">{formatCurrency(stats.totalExpense)}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slate-50">
              <span className="text-sm text-slate-500">Net Balance</span>
              <span className="text-sm font-bold text-slate-800">{formatCurrency(stats.revenue - stats.totalExpense)}</span>
            </div>
            <div className="pt-2">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500">Expense Ratio</span>
                <span className="font-semibold text-amber-600">{expenseRatio}%</span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min(expenseRatio, 100)}%`,
                    background: expenseRatio > 90 ? '#ef4444' : expenseRatio > 75 ? '#f59e0b' : '#10b981',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Expense breakdown rows */}
          <div className="mt-4 space-y-1.5">
            {[
              { label: 'Fuel', value: stats.fuelExpense, color: '#3b82f6' },
              { label: 'Driver', value: stats.driverExpense, color: '#8b5cf6' },
              { label: 'Toll', value: stats.tollExpense, color: '#f59e0b' },
              { label: 'Maintenance', value: stats.maintenanceExpense, color: '#10b981' },
              { label: 'Food & Parking', value: stats.foodExpense + stats.parkingExpense, color: '#f97316' },
              { label: 'Other', value: stats.otherExpense, color: '#ec4899' },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />
                <span className="text-slate-500 flex-1">{label}</span>
                <span className="font-medium text-slate-700">{formatCurrency(value)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Expense Pie */}
        <Card className="lg:col-span-2 p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Expense Breakdown</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={expensePie}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                dataKey="value"
                animationBegin={200}
                animationDuration={800}
              >
                {expensePie.map((_, i) => (
                  <Cell key={i} fill={EXPENSE_COLORS[i % EXPENSE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number, name: string) => [formatCurrency(value), name]}
              />
              <Legend
                formatter={(value, entry) => {
                  const total = expensePie.reduce((s, d) => s + d.value, 0);
                  const pct = total > 0 ? ((entry.payload as { value: number }).value / total * 100).toFixed(1) : '0';
                  return <span className="text-xs text-slate-600">{value} ({pct}%)</span>;
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* KM trend + Monthly trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Daily KM This Month</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={dailyKm} margin={{ left: 0, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="km"
                name="KM"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, fill: '#3b82f6' }}
                animationDuration={800}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Monthly Expense Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyTrend} margin={{ left: 0, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v) => `₹${(v/100000).toFixed(1)}L`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="expense" name="Expense" fill="#6366f1" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Recent Trips + Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Recent Trips</h2>
            <a href="/trips" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">View All <ArrowRight size={12} /></a>
          </div>
          <div className="space-y-2">
            {recentTrips.length === 0 ? (
              <div className="text-center py-8">
                <Route size={32} className="text-slate-300 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No trips recorded yet.</p>
                <Button size="sm" className="mt-3" onClick={() => setAddTrip(true)}>Add Completed Trip</Button>
              </div>
            ) : recentTrips.map(trip => {
              const truck = trucks.find(t => t.id === trip.truckId);
              return (
                <div key={trip.id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors">
                  <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                    <Truck size={15} className="text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{truck?.truckNumber || '—'}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <MapPin size={10} />
                      {trip.fromLocation} → {trip.destination}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-slate-700">{formatCurrency(trip.totalExpense)}</p>
                    <p className="text-xs text-slate-400">{trip.totalKm} KM · {trip.date}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Recent Expenses</h2>
            <a href="/expenses" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">View All <ArrowRight size={12} /></a>
          </div>
          <div className="space-y-2">
            {recentExpenses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-400 text-sm">No expenses recorded.</p>
              </div>
            ) : recentExpenses.map(exp => {
              const truck = trucks.find(t => t.id === exp.truckId);
              return (
                <div key={exp.id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors">
                  <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center shrink-0">
                    <IndianRupee size={15} className="text-orange-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 truncate">{exp.category}</p>
                    <p className="text-xs text-slate-400">{truck?.truckNumber || '—'} · {exp.date}</p>
                  </div>
                  <div className="text-sm font-semibold text-red-600">{formatCurrency(exp.amount)}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Insights */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb size={18} className="text-amber-500" />
          <h2 className="text-base font-semibold text-slate-800">Fleet Insights</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Top Performer',
              value: topTruck ? `${topTruck.truckNumber} travelled the most this month.` : 'No data yet.',
              color: 'text-blue-600', bg: 'bg-blue-50',
            },
            {
              label: 'Fleet Mileage',
              value: `Average fleet mileage is ${avgMileage} KM/L.`,
              color: 'text-emerald-600', bg: 'bg-emerald-50',
            },
            {
              label: 'Fuel Cost Share',
              value: `Fuel represents ${fuelPct}% of total monthly expenses.`,
              color: 'text-orange-600', bg: 'bg-orange-50',
            },
            {
              label: 'Top Driver',
              value: topDriver ? `${topDriver.name} completed the most trips this month.` : 'No data yet.',
              color: 'text-violet-600', bg: 'bg-violet-50',
            },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-xl p-4`}>
              <p className={`text-xs font-semibold ${color} uppercase tracking-wider mb-1`}>{label}</p>
              <p className="text-sm text-slate-600">{value}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Modals */}
      <AddTripModal open={addTrip} onClose={() => setAddTrip(false)} />
      <AddTruckModal open={addTruck} onClose={() => setAddTruck(false)} />
      <AddDriverModal open={addDriver} onClose={() => setAddDriver(false)} />
      <AddExpenseModal open={addExpense} onClose={() => setAddExpense(false)} />
    </div>
  );
};
