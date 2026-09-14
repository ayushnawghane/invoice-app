'use client';

import { useState, FormEvent } from 'react';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { INDIAN_STATES } from '@/lib/gst';
import type { CompanyMaster } from '@/lib/types';

export interface MasterFormValues {
  business_name: string;
  tagline: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  phone: string;
  alt_phone: string;
  email: string;
  gstin: string;
  pan: string;
  bank_name: string;
  bank_account_no: string;
  bank_ifsc: string;
  bank_branch: string;
  signatory_name: string;
  signatory_designation: string;
}

export const emptyMasterForm: MasterFormValues = {
  business_name: '',
  tagline: '',
  address_line1: '',
  address_line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  phone: '',
  alt_phone: '',
  email: '',
  gstin: '',
  pan: '',
  bank_name: '',
  bank_account_no: '',
  bank_ifsc: '',
  bank_branch: '',
  signatory_name: '',
  signatory_designation: '',
};

export function masterToFormValues(m: CompanyMaster): MasterFormValues {
  return {
    business_name: m.business_name ?? '',
    tagline: m.tagline ?? '',
    address_line1: m.address_line1 ?? '',
    address_line2: m.address_line2 ?? '',
    city: m.city ?? '',
    state: m.state ?? '',
    pincode: m.pincode ?? '',
    country: m.country ?? 'India',
    phone: m.phone ?? '',
    alt_phone: m.alt_phone ?? '',
    email: m.email ?? '',
    gstin: m.gstin ?? '',
    pan: m.pan ?? '',
    bank_name: m.bank_name ?? '',
    bank_account_no: m.bank_account_no ?? '',
    bank_ifsc: m.bank_ifsc ?? '',
    bank_branch: m.bank_branch ?? '',
    signatory_name: m.signatory_name ?? '',
    signatory_designation: m.signatory_designation ?? '',
  };
}

interface MasterFormProps {
  initial?: MasterFormValues;
  submitLabel?: string;
  loading?: boolean;
  onSubmit: (values: MasterFormValues) => void | Promise<void>;
  extraFooter?: React.ReactNode;
}

export default function MasterForm({ initial, submitLabel = 'Save', loading, onSubmit, extraFooter }: MasterFormProps) {
  const [values, setValues] = useState<MasterFormValues>(initial ?? emptyMasterForm);

  const set = (key: keyof MasterFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Business details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Business name" required value={values.business_name} onChange={set('business_name')} />
          <Input label="Tagline / business type" value={values.tagline} onChange={set('tagline')} placeholder="e.g. Thermocol, Packaging & Decoration" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Address</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Contact & tax</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Phone" required value={values.phone} onChange={set('phone')} />
          <Input label="Alternate phone" value={values.alt_phone} onChange={set('alt_phone')} />
          <Input label="Email" type="email" required value={values.email} onChange={set('email')} />
          <Input label="GSTIN" value={values.gstin} onChange={set('gstin')} placeholder="27ACIPL1759K1Z7" />
          <Input label="PAN" value={values.pan} onChange={set('pan')} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Bank details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Bank name" value={values.bank_name} onChange={set('bank_name')} />
          <Input label="Account number" value={values.bank_account_no} onChange={set('bank_account_no')} />
          <Input label="IFSC code" value={values.bank_ifsc} onChange={set('bank_ifsc')} />
          <Input label="Branch" value={values.bank_branch} onChange={set('bank_branch')} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Signatory</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Signatory name" value={values.signatory_name} onChange={set('signatory_name')} />
          <Input label="Designation" value={values.signatory_designation} onChange={set('signatory_designation')} placeholder="Proprietor" />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
        {extraFooter}
      </div>
    </form>
  );
}
