import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/ui/Badge';
import DownloadPdfButton from '@/components/DownloadPdfButton';
import InvoiceStatusActions from '@/components/InvoiceStatusActions';
import DeleteInvoiceButton from '@/components/DeleteInvoiceButton';
import InvoicePaper from '@/components/InvoicePaper';

export default async function ViewInvoicePage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: invoice } = await supabase.from('invoices').select('*').eq('id', params.id).single();

  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold text-slate-900">{invoice.invoice_number}</h1>
            <StatusBadge status={invoice.status} />
          </div>
          <Link href={`/invoices/${invoice.id}/versions`} className="text-sm text-slate-500 hover:underline">
            View version history
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <InvoiceStatusActions invoiceId={invoice.id} status={invoice.status} />
          <Link href={`/invoices/${invoice.id}/edit`}>
            <Button variant="secondary">Edit</Button>
          </Link>
          <DownloadPdfButton
            targetId="invoice-paper"
            fileName={`invoice-${invoice.invoice_number}.pdf`}
            invoiceId={invoice.id}
            invoiceNumber={invoice.invoice_number}
          />
          <DeleteInvoiceButton invoiceId={invoice.id} invoiceNumber={invoice.invoice_number} />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 p-2 shadow-sm sm:p-4">
        <InvoicePaper html={extractBody(invoice.html_content ?? '')} />
      </div>
    </div>
  );
}

function extractBody(html: string): string {
  const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  return match ? match[1] : html;
}
