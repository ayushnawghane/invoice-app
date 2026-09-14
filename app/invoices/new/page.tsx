import { createClient } from '@/lib/supabase/server';
import InvoiceForm from '@/components/InvoiceForm';
import type { CompanyMaster, Client } from '@/lib/types';

export default async function NewInvoicePage() {
  const supabase = createClient();

  const [{ data: masters }, { data: clients }, { data: profile }] = await Promise.all([
    supabase.from('company_masters').select('*').order('is_default', { ascending: false }),
    supabase.from('clients').select('*').order('name'),
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return { data: null };
      return supabase.from('profiles').select('company_id').eq('id', user.id).single();
    }),
  ]);

  let nextInvoiceNumberPreview: string | undefined;
  if (profile?.company_id) {
    const { data: company } = await supabase
      .from('companies')
      .select('next_invoice_seq')
      .eq('id', profile.company_id)
      .single();
    if (company) {
      nextInvoiceNumberPreview = `INV-${String((company.next_invoice_seq ?? 0) + 1).padStart(4, '0')}`;
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">New Invoice</h1>
      <p className="mt-1 text-sm text-slate-500">Add items, pick GST treatment, and preview before saving.</p>
      <div className="mt-6">
        <InvoiceForm
          masters={(masters ?? []) as CompanyMaster[]}
          clients={(clients ?? []) as Client[]}
          mode="create"
          nextInvoiceNumberPreview={nextInvoiceNumberPreview}
        />
      </div>
    </div>
  );
}
