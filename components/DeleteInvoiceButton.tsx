'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export default function DeleteInvoiceButton({ invoiceId, invoiceNumber }: { invoiceId: string; invoiceNumber: string }) {
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Delete invoice ${invoiceNumber}? It will be moved out of your active invoice list.`)) return;
    setLoading(true);

    await supabase.from('invoices').update({ deleted_at: new Date().toISOString() }).eq('id', invoiceId);

    if (profile) {
      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        company_id: profile.company_id!,
        invoice_id: invoiceId,
        action: 'invoice_deleted',
        details: `Invoice ${invoiceNumber} deleted`,
      });
    }

    router.push('/invoices');
    router.refresh();
  };

  return (
    <Button type="button" variant="danger" loading={loading} onClick={handleDelete}>
      Delete
    </Button>
  );
}
