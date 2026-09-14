'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Input } from '@/components/ui/Input';
import MasterForm, { MasterFormValues } from '@/components/MasterForm';

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();
  const { refreshProfile } = useAuth();
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: MasterFormValues) => {
    if (!companyName.trim()) {
      setError('Company name is required');
      return;
    }
    setError('');
    setLoading(true);

    const { error } = await supabase.rpc('create_company_and_master', {
      p_company_name: companyName,
      p_master: values,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    await refreshProfile();
    router.push('/dashboard');
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-2xl font-semibold text-slate-900">Set up your company</h1>
        <p className="mt-1 text-sm text-slate-500">
          This becomes your first Master profile — the details printed on every invoice you issue.
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {error && <div className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}

          <div className="mb-6">
            <Input
              label="Company name (internal reference)"
              required
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              hint="Used to identify your account — can differ from your business name below"
            />
          </div>

          <MasterForm submitLabel="Finish setup" loading={loading} onSubmit={handleSubmit} />
        </div>
      </motion.div>
    </div>
  );
}
