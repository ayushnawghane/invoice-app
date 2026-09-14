'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import MasterForm, { masterToFormValues, MasterFormValues } from '@/components/MasterForm';
import { Button } from '@/components/ui/Button';
import type { CompanyMaster } from '@/lib/types';

export default function EditMasterPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const supabase = createClient();
  const { profile } = useAuth();
  const [master, setMaster] = useState<CompanyMaster | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    supabase
      .from('company_masters')
      .select('*')
      .eq('id', params.id)
      .single()
      .then(({ data }) => {
        setMaster(data as CompanyMaster);
        setFetching(false);
      });
  }, [params.id, supabase]);

  const handleSubmit = async (values: MasterFormValues) => {
    setError('');
    setLoading(true);

    const { error } = await supabase.from('company_masters').update(values).eq('id', params.id);

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    if (profile) {
      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        company_id: profile.company_id!,
        action: 'master_updated',
        details: `Master "${values.business_name}" updated`,
      });
    }

    router.push('/masters');
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this master? This cannot be undone.')) return;
    await supabase.from('company_masters').delete().eq('id', params.id);
    router.push('/masters');
    router.refresh();
  };

  if (fetching) {
    return <div className="mx-auto max-w-2xl px-4 py-8 text-sm text-slate-500 sm:px-6">Loading…</div>;
  }

  if (!master) {
    return <div className="mx-auto max-w-2xl px-4 py-8 text-sm text-slate-500 sm:px-6">Master not found.</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Edit Master</h1>
      <p className="mt-1 text-sm text-slate-500">Changes only affect future invoices — past invoices keep their frozen snapshot.</p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
        <MasterForm
          initial={masterToFormValues(master)}
          submitLabel="Save changes"
          loading={loading}
          onSubmit={handleSubmit}
          extraFooter={
            (
              <Button type="button" variant="danger" onClick={handleDelete}>
                Delete
              </Button>
            )
          }
        />
      </div>
    </div>
  );
}
