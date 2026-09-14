'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import ClientForm, { clientToFormValues, ClientFormValues } from '@/components/ClientForm';
import { Button } from '@/components/ui/Button';
import type { Client } from '@/lib/types';

export default function EditClientPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const supabase = createClient();
  const { profile } = useAuth();
  const [client, setClient] = useState<Client | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    supabase
      .from('clients')
      .select('*')
      .eq('id', params.id)
      .single()
      .then(({ data }) => {
        setClient(data as Client);
        setFetching(false);
      });
  }, [params.id, supabase]);

  const handleSubmit = async (values: ClientFormValues) => {
    setError('');
    setLoading(true);

    const { error } = await supabase.from('clients').update(values).eq('id', params.id);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (profile) {
      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        company_id: profile.company_id!,
        action: 'client_updated',
        details: `Client "${values.name}" updated`,
      });
    }

    router.push('/clients');
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this client? This cannot be undone.')) return;
    await supabase.from('clients').delete().eq('id', params.id);
    router.push('/clients');
    router.refresh();
  };

  if (fetching) {
    return <div className="mx-auto max-w-2xl px-4 py-8 text-sm text-slate-500 sm:px-6">Loading…</div>;
  }

  if (!client) {
    return <div className="mx-auto max-w-2xl px-4 py-8 text-sm text-slate-500 sm:px-6">Client not found.</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Edit Client</h1>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <ClientForm
          initial={clientToFormValues(client)}
          submitLabel="Save changes"
          loading={loading}
          onSubmit={handleSubmit}
          extraFooter={
            <Button type="button" variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          }
        />
      </div>
    </div>
  );
}
