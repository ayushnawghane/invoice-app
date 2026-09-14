'use client';

import { useState, FormEvent } from 'react';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { INDIAN_STATES } from '@/lib/gst';
import type { Client } from '@/lib/types';

export interface ClientFormValues {
  name: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  gstin: string;
  email: string;
  phone: string;
  location_note: string;
}

export const emptyClientForm: ClientFormValues = {
  name: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  gstin: '',
  email: '',
  phone: '',
  location_note: '',
};

export function clientToFormValues(c: Client): ClientFormValues {
  return {
    name: c.name ?? '',
    address_line1: c.address_line1 ?? '',
    address_line2: c.address_line2 ?? '',
    city: c.city ?? '',
    state: c.state ?? '',
    pincode: c.pincode ?? '',
    country: c.country ?? 'India',
    gstin: c.gstin ?? '',
    email: c.email ?? '',
    phone: c.phone ?? '',
    location_note: c.location_note ?? '',
  };
}

interface ClientFormProps {
  initial?: ClientFormValues;
  submitLabel?: string;
  loading?: boolean;
  onSubmit: (values: ClientFormValues) => void | Promise<void>;
  extraFooter?: React.ReactNode;
}

export default function ClientForm({ initial, submitLabel = 'Save', loading, onSubmit, extraFooter }: ClientFormProps) {
  const [values, setValues] = useState<ClientFormValues>(initial ?? emptyClientForm);

  const set = (key: keyof ClientFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Client / company name" required value={values.name} onChange={set('name')} />
        <Input label="GSTIN" value={values.gstin} onChange={set('gstin')} />
        <Input label="Address line 1" required value={values.address_line1} onChange={set('address_line1')} />
        <Input label="Address line 2" value={values.address_line2} onChange={set('address_line2')} />
        <Input label="City" required value={values.city} onChange={set('city')} />
        <Select label="State" required value={values.state} onChange={set('state')}>
          <option value="">Select state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Input label="Pincode" required value={values.pincode} onChange={set('pincode')} />
        <Input label="Country" value={values.country} onChange={set('country')} />
        <Input label="Email" type="email" value={values.email} onChange={set('email')} />
        <Input label="Phone" value={values.phone} onChange={set('phone')} />
        <Input
          label="Location note"
          value={values.location_note}
          onChange={set('location_note')}
          placeholder="e.g. site / reference location"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
        {extraFooter}
      </div>
    </form>
  );
}
