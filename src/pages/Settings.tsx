import React, { useState } from 'react';
import { Save, Building2 } from 'lucide-react';
import { Card, Input, Button } from '../components/ui/Elements';
import { useStore } from '../store/useStore';

export const Settings: React.FC = () => {
  const { showToast } = useStore();
  const [company, setCompany] = useState({
    name: 'ABC Transport & Logistics',
    phone: '+91 98765 43210',
    email: 'info@abctransport.com',
    address: 'Bangalore, Karnataka',
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Building2 size={20} className="text-blue-600" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-800">Company Information</h2>
            <p className="text-xs text-slate-400">Update your company details</p>
          </div>
        </div>
        <div className="space-y-4">
          <Input label="Company Name" value={company.name} onChange={e => setCompany(c => ({ ...c, name: e.target.value }))} />
          <Input label="Phone" value={company.phone} onChange={e => setCompany(c => ({ ...c, phone: e.target.value }))} />
          <Input label="Email" type="email" value={company.email} onChange={e => setCompany(c => ({ ...c, email: e.target.value }))} />
          <Input label="Address" value={company.address} onChange={e => setCompany(c => ({ ...c, address: e.target.value }))} />
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Units & Currency</h2>
        <div className="space-y-3">
          {[
            { label: 'Currency', value: '₹ INR (Indian Rupee)' },
            { label: 'Fuel Unit', value: 'Litres (L)' },
            { label: 'Distance Unit', value: 'Kilometres (KM)' },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-3 border-b border-slate-50 last:border-0">
              <span className="text-sm text-slate-600">{label}</span>
              <span className="text-sm font-medium text-slate-800 bg-slate-100 px-3 py-1 rounded-lg">{value}</span>
            </div>
          ))}
        </div>
      </Card>

      <Button
        variant="primary"
        icon={<Save size={16} />}
        onClick={() => showToast('Settings saved successfully!')}
      >
        Save Settings
      </Button>
    </div>
  );
};

export const Company: React.FC = () => {
  const { trucks, drivers, trips, showToast } = useStore();
  const totalKm = trips.reduce((s, t) => s + t.totalKm, 0);
  const totalExpense = trips.reduce((s, t) => s + t.totalExpense, 0);

  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Building2 size={32} className="text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">ABC Transport & Logistics</h2>
            <p className="text-slate-500">Bangalore, Karnataka</p>
            <p className="text-slate-400 text-sm">+91 98765 43210 · info@abctransport.com</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Trucks', value: trucks.length },
          { label: 'Active Drivers', value: drivers.filter(d => d.status === 'Active').length },
          { label: 'Total Trips (All Time)', value: trips.length },
          { label: 'Total KM (All Time)', value: `${totalKm.toLocaleString('en-IN')} KM` },
          { label: 'Total Expenses (All Time)', value: `₹${(totalExpense/100000).toFixed(1)}L` },
        ].map(({ label, value }) => (
          <Card key={label} className="p-4 text-center">
            <p className="text-xs text-slate-400">{label}</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{value}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};
