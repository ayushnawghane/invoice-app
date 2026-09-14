'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

export default function RestoreInvoiceButton({ invoiceId, invoiceNumber }: { invoiceId: string; invoiceNumber: string }) {
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleRestore = async () => {
    setLoading(true);
    await supabase.from('invoices').update({ deleted_at: null }).eq('id', invoiceId);

    if (profile) {
      await supabase.from('audit_logs').insert({
        user_id: profile.id,
        company_id: profile.company_id!,
        invoice_id: invoiceId,
        action: 'invoice_restored',
        details: `Invoice ${invoiceNumber} restored from trash`,
      });
    }

    router.refresh();
    setLoading(false);
  };

  return (
    <Button type="button" variant="secondary" size="sm" loading={loading} onClick={handleRestore}>
      Restore
    </Button>
  );
}
