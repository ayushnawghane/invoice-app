import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import InvoiceForm from '@/components/InvoiceForm';
import type { CompanyMaster, Client, InvoiceItem } from '@/lib/types';

export default async function EditInvoicePage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const [{ data: invoice }, { data: items }, { data: masters }, { data: clients }] = await Promise.all([
    supabase.from('invoices').select('*').eq('id', params.id).single(),
    supabase.from('invoice_items').select('*').eq('invoice_id', params.id).order('sr_no'),
    supabase.from('company_masters').select('*').order('is_default', { ascending: false }),
    supabase.from('clients').select('*').order('name'),
  ]);

  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold text-slate-900">Edit Invoice {invoice.invoice_number}</h1>
      <p className="mt-1 text-sm text-slate-500">Saving creates a new version snapshot for the audit trail.</p>
      <div className="mt-6">
        <InvoiceForm
          masters={(masters ?? []) as CompanyMaster[]}
          clients={(clients ?? []) as Client[]}
          mode="edit"
          invoiceId={invoice.id}
          initial={{
            invoice_number: invoice.invoice_number,
            company_master_id: invoice.company_master_id,
            client_id: invoice.client_id,
            buyer_snapshot: invoice.buyer_snapshot,
            invoice_date: invoice.invoice_date,
            due_date: invoice.due_date,
            place_of_supply: invoice.place_of_supply,
            status: invoice.status,
            gst_mode: invoice.gst_mode,
            gst_rate: invoice.gst_rate,
            discount: invoice.discount,
            notes: invoice.notes,
            terms: invoice.terms,
            items: ((items ?? []) as InvoiceItem[]).map((it) => ({
              description: it.description,
              hsn_code: it.hsn_code,
              unit: it.unit,
              quantity: it.quantity,
              rate: it.rate,
            })),
          }}
        />
      </div>
    </div>
  );
}
