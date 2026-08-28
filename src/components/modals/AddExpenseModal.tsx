import React, { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Modal } from '../ui/Modal';
import { Button, Input, Select, TextArea } from '../ui/Elements';
import type { Expense } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

const categories = [
  'Fuel', 'Maintenance', 'Repair', 'Toll', 'Insurance', 'Food', 'Parking', 'Other'
].map(c => ({ value: c, label: c }));

export const AddExpenseModal: React.FC<Props> = ({ open, onClose }) => {
  const { addExpense, trucks, showToast } = useStore();
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    truckId: '', category: '', description: '', amount: '', notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.date) e.date = 'Date is required';
    if (!form.truckId) e.truckId = 'Truck is required';
    if (!form.category) e.category = 'Category is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.amount || Number(form.amount) <= 0) e.amount = 'Valid amount is required';
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const exp: Omit<Expense, 'id'> = {
      date: form.date,
      truckId: form.truckId,
      category: form.category,
      description: form.description.trim(),
      amount: Number(form.amount),
      notes: form.notes,
    };
    addExpense(exp);
    showToast('Expense recorded successfully!');
    onClose();
    setForm({ date: new Date().toISOString().split('T')[0], truckId: '', category: '', description: '', amount: '', notes: '' });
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
      title="Add Expense"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit}>Save Expense</Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Input label="Date *" type="date" value={form.date} onChange={set('date')} error={errors.date} />
        <Select
          label="Truck *"
          options={trucks.map(t => ({ value: t.id, label: t.truckNumber }))}
          value={form.truckId}
          onChange={set('truckId') as React.ChangeEventHandler<HTMLSelectElement>}
          error={errors.truckId}
        />
        <Select label="Category *" options={categories} value={form.category} onChange={set('category') as React.ChangeEventHandler<HTMLSelectElement>} error={errors.category} />
        <Input label="Amount (₹) *" type="number" placeholder="0" value={form.amount} onChange={set('amount')} error={errors.amount} />
        <div className="col-span-2">
          <Input label="Description *" placeholder="e.g. Engine oil change" value={form.description} onChange={set('description')} error={errors.description} />
        </div>
        <div className="col-span-2">
          <TextArea label="Notes" placeholder="Any additional notes..." value={form.notes} onChange={set('notes')} />
        </div>
      </div>
    </Modal>
  );
};
