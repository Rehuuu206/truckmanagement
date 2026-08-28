import React, { useState, useEffect } from 'react';
import { useStore } from '../../store/useStore';
import { Modal } from '../ui/Modal';
import { Button, Input, Select, TextArea } from '../ui/Elements';
import type { Trip } from '../../types';
import { formatCurrency } from '../../utils/calc';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const AddTripModal: React.FC<Props> = ({ open, onClose }) => {
  const { addTrip, trucks, drivers, showToast } = useStore();

  const init = {
    date: new Date().toISOString().split('T')[0],
    truckId: '', driverId: '',
    fromLocation: '', destination: '',
    startingKm: '', endingKm: '',
    fuelType: 'Diesel', fuelLitres: '', fuelRate: '92', fuelAmount: '',
    driverPayment: '', driverAdvance: '', driverAllowance: '',
    toll: '', food: '', parking: '', maintenance: '', otherExpense: '',
    notes: '',
  };

  const [form, setForm] = useState(init);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const totalKm = Math.max(0, (Number(form.endingKm) || 0) - (Number(form.startingKm) || 0));
  const fuelAmount = form.fuelAmount
    ? Number(form.fuelAmount)
    : (Number(form.fuelLitres) || 0) * (Number(form.fuelRate) || 0);
  const driverTotal = (Number(form.driverPayment) || 0) + (Number(form.driverAdvance) || 0) + (Number(form.driverAllowance) || 0);
  const totalExpense = fuelAmount + driverTotal + (Number(form.toll) || 0) + (Number(form.food) || 0)
    + (Number(form.parking) || 0) + (Number(form.maintenance) || 0) + (Number(form.otherExpense) || 0);

  // Auto-fill driver from truck selection
  useEffect(() => {
    if (form.truckId) {
      const truck = trucks.find(t => t.id === form.truckId);
      if (truck) {
        const driver = drivers.find(d => d.truckId === truck.id);
        if (driver) setForm(f => ({ ...f, driverId: driver.id }));
      }
    }
  }, [form.truckId, trucks, drivers]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.date) e.date = 'Required';
    if (!form.truckId) e.truckId = 'Select a truck';
    if (!form.driverId) e.driverId = 'Select a driver';
    if (!form.fromLocation.trim()) e.fromLocation = 'Required';
    if (!form.destination.trim()) e.destination = 'Required';
    if (!form.startingKm) e.startingKm = 'Required';
    if (!form.endingKm) e.endingKm = 'Required';
    if (Number(form.endingKm) <= Number(form.startingKm)) e.endingKm = 'Must be greater than starting KM';
    if (!form.fuelLitres || Number(form.fuelLitres) < 0) e.fuelLitres = 'Required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }

    const trip: Omit<Trip, 'id'> = {
      date: form.date,
      truckId: form.truckId,
      driverId: form.driverId,
      fromLocation: form.fromLocation.trim(),
      destination: form.destination.trim(),
      startingKm: Number(form.startingKm),
      endingKm: Number(form.endingKm),
      totalKm,
      fuelType: form.fuelType,
      fuelLitres: Number(form.fuelLitres),
      fuelRate: Number(form.fuelRate) || 0,
      fuelAmount,
      driverPayment: Number(form.driverPayment) || 0,
      driverAdvance: Number(form.driverAdvance) || 0,
      driverAllowance: Number(form.driverAllowance) || 0,
      toll: Number(form.toll) || 0,
      food: Number(form.food) || 0,
      parking: Number(form.parking) || 0,
      maintenance: Number(form.maintenance) || 0,
      otherExpense: Number(form.otherExpense) || 0,
      totalExpense,
      notes: form.notes,
    };
    addTrip(trip);
    showToast('Trip added successfully! Dashboard updated.');
    onClose();
    setForm(init);
    setErrors({});
  };

  const set = (k: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErrors(er => { const n = { ...er }; delete n[k]; return n; });
  };

  const fuelTypes = [
    { value: 'Diesel', label: 'Diesel' },
    { value: 'Petrol', label: 'Petrol' },
    { value: 'CNG', label: 'CNG' },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add Completed Trip"
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Save Trip</Button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Basic Info */}
        <section>
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Basic Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Input label="Trip Date *" type="date" value={form.date} onChange={set('date')} error={errors.date} />
            <Select
              label="Truck *"
              options={trucks.map(t => ({ value: t.id, label: t.truckNumber }))}
              value={form.truckId}
              onChange={set('truckId') as React.ChangeEventHandler<HTMLSelectElement>}
              error={errors.truckId}
            />
            <Select
              label="Driver *"
              options={drivers.map(d => ({ value: d.id, label: d.name }))}
              value={form.driverId}
              onChange={set('driverId') as React.ChangeEventHandler<HTMLSelectElement>}
              error={errors.driverId}
            />
            <Input label="From *" placeholder="Bangalore" value={form.fromLocation} onChange={set('fromLocation')} error={errors.fromLocation} />
            <Input label="Destination *" placeholder="Hyderabad" value={form.destination} onChange={set('destination')} error={errors.destination} />
          </div>
        </section>

        {/* KM Info */}
        <section>
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">KM Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Input label="Starting KM *" type="number" placeholder="125000" value={form.startingKm} onChange={set('startingKm')} error={errors.startingKm} />
            <Input label="Ending KM *" type="number" placeholder="125420" value={form.endingKm} onChange={set('endingKm')} error={errors.endingKm} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Total Distance</label>
              <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm font-bold text-blue-700">
                {totalKm.toLocaleString('en-IN')} KM
              </div>
            </div>
          </div>
        </section>

        {/* Fuel */}
        <section>
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Fuel Information</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Select label="Fuel Type" options={fuelTypes} value={form.fuelType} onChange={set('fuelType') as React.ChangeEventHandler<HTMLSelectElement>} />
            <Input label="Fuel Qty (L) *" type="number" placeholder="85" value={form.fuelLitres} onChange={set('fuelLitres')} error={errors.fuelLitres} />
            <Input label="Rate (₹/L)" type="number" placeholder="92" value={form.fuelRate} onChange={set('fuelRate')} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Fuel Amount</label>
              <div className="px-3 py-2 bg-orange-50 border border-orange-200 rounded-lg text-sm font-bold text-orange-700">
                {formatCurrency(fuelAmount)}
              </div>
            </div>
          </div>
        </section>

        {/* Driver */}
        <section>
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Driver Payment</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Input label="Driver Payment (₹)" type="number" placeholder="1500" value={form.driverPayment} onChange={set('driverPayment')} />
            <Input label="Advance (₹)" type="number" placeholder="500" value={form.driverAdvance} onChange={set('driverAdvance')} />
            <Input label="Allowance (₹)" type="number" placeholder="300" value={form.driverAllowance} onChange={set('driverAllowance')} />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-slate-700">Driver Total</label>
              <div className="px-3 py-2 bg-violet-50 border border-violet-200 rounded-lg text-sm font-bold text-violet-700">
                {formatCurrency(driverTotal)}
              </div>
            </div>
          </div>
        </section>

        {/* Additional Expenses */}
        <section>
          <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wider mb-3">Additional Expenses</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Input label="Toll (₹)" type="number" placeholder="0" value={form.toll} onChange={set('toll')} />
            <Input label="Food (₹)" type="number" placeholder="0" value={form.food} onChange={set('food')} />
            <Input label="Parking (₹)" type="number" placeholder="0" value={form.parking} onChange={set('parking')} />
            <Input label="Maintenance/Repair (₹)" type="number" placeholder="0" value={form.maintenance} onChange={set('maintenance')} />
            <Input label="Other (₹)" type="number" placeholder="0" value={form.otherExpense} onChange={set('otherExpense')} />
          </div>
        </section>

        {/* Total */}
        <div className="bg-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">Total Trip Expense</p>
            <p className="text-white text-2xl font-bold">{formatCurrency(totalExpense)}</p>
          </div>
          <div className="text-right text-slate-400 text-sm space-y-0.5">
            <div>Fuel: {formatCurrency(fuelAmount)}</div>
            <div>Driver: {formatCurrency(driverTotal)}</div>
            <div>Operating: {formatCurrency((Number(form.toll)||0)+(Number(form.food)||0)+(Number(form.parking)||0))}</div>
          </div>
        </div>

        {/* Notes */}
        <TextArea label="Notes" placeholder="Delivery completed successfully. No vehicle issues." value={form.notes} onChange={set('notes')} />
      </div>
    </Modal>
  );
};
