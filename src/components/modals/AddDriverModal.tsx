import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Modal } from '../ui/Modal';
import { Button, Input, Select, TextArea } from '../ui/Elements';
import type { Driver } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const AddDriverModal: React.FC<Props> = ({ open, onClose }) => {
  const { addDriver, trucks, showToast } = useStore();
  const [form, setForm] = useState({
    name: '', phone: '', truckId: '', salary: '', allowance: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Driver name is required';
    if (!/^\d{10}$/.test(form.phone)) e.phone = 'Valid 10-digit phone is required';
    if (!form.salary || Number(form.salary) < 0) e.salary = 'Valid salary is required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const d: Omit<Driver, 'id'> = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      truckId: form.truckId,
      salary: Number(form.salary),
      allowance: Number(form.allowance) || 0,
      status: 'Active',
    };
    addDriver(d);
    showToast('Driver added successfully!');
    onClose();
    setForm({ name: '', phone: '', truckId: '', salary: '', allowance: '', notes: '' });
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
      title="Add New Driver"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Add Driver</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Driver Name *" placeholder="Ravi Kumar" value={form.name} onChange={set('name')} error={errors.name} />
        </div>
        <Input label="Phone Number *" placeholder="9876543210" value={form.phone} onChange={set('phone')} error={errors.phone} />
        <Select
          label="Assign Truck"
          options={trucks.map(t => ({ value: t.id, label: t.truckNumber }))}
          value={form.truckId}
          onChange={set('truckId') as React.ChangeEventHandler<HTMLSelectElement>}
        />
        <Input label="Monthly Salary (₹) *" type="number" placeholder="25000" value={form.salary} onChange={set('salary')} error={errors.salary} />
        <Input label="Daily Allowance (₹)" type="number" placeholder="500" value={form.allowance} onChange={set('allowance')} />
        <div className="col-span-2">
          <TextArea label="Notes" placeholder="Any additional notes..." value={form.notes} onChange={set('notes')} />
        </div>
      </div>
    </Modal>
  );
};
