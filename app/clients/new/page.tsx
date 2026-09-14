'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import ClientForm, { ClientFormValues } from '@/components/ClientForm';

export default function NewClientPage() {
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: ClientFormValues) => {
    if (!profile?.company_id) return;
    setError('');
    setLoading(true);

    const { error } = await supabase.from('clients').insert({ ...values, company_id: profile.company_id });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    await supabase.from('audit_logs').insert({
      user_id: profile.id,
      company_id: profile.company_id,
      action: 'client_created',
      details: `Client "${values.name}" created`,
    });

    router.push('/clients');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">New Client</h1>
      <p className="mt-1 text-sm text-slate-500">Save a buyer profile to reuse on future invoices.</p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <ClientForm submitLabel="Create client" loading={loading} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
