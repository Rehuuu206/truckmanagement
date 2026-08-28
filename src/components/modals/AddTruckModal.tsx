import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Modal } from '../ui/Modal';
import { Button, Input, Select, TextArea } from '../ui/Elements';
import type { Truck } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

const fuelTypes = [
  { value: 'Diesel', label: 'Diesel' },
  { value: 'Petrol', label: 'Petrol' },
  { value: 'CNG', label: 'CNG' },
];

const truckTypes = [
  { value: '6 Wheeler', label: '6 Wheeler' },
  { value: '10 Wheeler', label: '10 Wheeler' },
  { value: '12 Wheeler', label: '12 Wheeler' },
  { value: '14 Wheeler', label: '14 Wheeler' },
  { value: '16 Wheeler', label: '16 Wheeler' },
  { value: '18 Wheeler', label: '18 Wheeler' },
];

export const AddTruckModal: React.FC<Props> = ({ open, onClose }) => {
  const { addTruck, drivers, showToast } = useStore();
  const [form, setForm] = useState({
    truckNumber: '', model: '', type: '', fuelType: '',
    driverId: '', currentOdometer: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.truckNumber.trim()) e.truckNumber = 'Truck number is required';
    if (!form.model.trim()) e.model = 'Model is required';
    if (!form.type) e.type = 'Type is required';
    if (!form.fuelType) e.fuelType = 'Fuel type is required';
    if (!form.currentOdometer || Number(form.currentOdometer) < 0) e.currentOdometer = 'Valid odometer is required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const newTruck: Omit<Truck, 'id'> = {
      truckNumber: form.truckNumber.trim().toUpperCase(),
      model: form.model.trim(),
      type: form.type,
      fuelType: form.fuelType,
      driverId: form.driverId,
      currentOdometer: Number(form.currentOdometer),
      status: 'Active',
      notes: form.notes,
    };
    addTruck(newTruck);
    showToast('Truck added successfully!');
    onClose();
    setForm({ truckNumber: '', model: '', type: '', fuelType: '', driverId: '', currentOdometer: '', notes: '' });
    setErrors({});
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [k]: e.target.value }));
    setErrors(er => { const n = { ...er }; delete n[k]; return n; });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add New Truck"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Add Truck</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Truck Number *" placeholder="KA-01-AB-1234" value={form.truckNumber} onChange={set('truckNumber')} error={errors.truckNumber} />
        </div>
        <Input label="Model *" placeholder="Tata Signa 4825.S" value={form.model} onChange={set('model')} error={errors.model} />
        <Select label="Truck Type *" options={truckTypes} value={form.type} onChange={set('type') as React.ChangeEventHandler<HTMLSelectElement>} error={errors.type} />
        <Select label="Fuel Type *" options={fuelTypes} value={form.fuelType} onChange={set('fuelType') as React.ChangeEventHandler<HTMLSelectElement>} error={errors.fuelType} />
        <Input label="Current Odometer (KM) *" type="number" placeholder="50000" value={form.currentOdometer} onChange={set('currentOdometer')} error={errors.currentOdometer} />
        <div className="col-span-2">
          <Select
            label="Assign Driver"
            options={drivers.map(d => ({ value: d.id, label: d.name }))}
            value={form.driverId}
            onChange={set('driverId') as React.ChangeEventHandler<HTMLSelectElement>}
          />
        </div>
        <div className="col-span-2">
          <TextArea label="Notes" placeholder="Any additional notes..." value={form.notes} onChange={set('notes')} />
        </div>
      </div>
    </Modal>
  );
};
