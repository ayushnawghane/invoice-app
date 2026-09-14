'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import type { InvoiceStatus } from '@/lib/types';

const NEXT_STATUS: Record<InvoiceStatus, { label: string; next: InvoiceStatus }[]> = {
  draft: [{ label: 'Mark finalized', next: 'finalized' }],
  finalized: [
    { label: 'Mark paid', next: 'paid' },
    { label: 'Cancel', next: 'cancelled' },
  ],
  paid: [],
  cancelled: [],
};

export default function InvoiceStatusActions({ invoiceId, status }: { invoiceId: string; status: InvoiceStatus }) {
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const changeStatus = async (next: InvoiceStatus) => {
    setLoading(next);
    await supabase.from('invoices').update({ status: next }).eq('id', invoiceId);
    if (profile) {
      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        company_id: profile.company_id!,
        invoice_id: invoiceId,
        action: 'invoice_status_changed',
        details: `Status changed to ${next}`,
      });
    }
    router.refresh();
    setLoading(null);
  };

  const options = NEXT_STATUS[status] ?? [];
  if (options.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <Button
          key={opt.next}
          type="button"
          variant={opt.next === 'cancelled' ? 'danger' : 'secondary'}
          size="sm"
          loading={loading === opt.next}
          onClick={() => changeStatus(opt.next)}
        >
          {opt.label}
        </Button>
      ))}
    </div>
  );
}
