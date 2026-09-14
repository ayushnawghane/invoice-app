import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';

export default async function InvoiceVersionsPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const [{ data: invoice }, { data: versions }] = await Promise.all([
    supabase.from('invoices').select('invoice_number').eq('id', params.id).single(),
    supabase
      .from('invoice_versions')
      .select('*, profiles!edited_by(name)')
      .eq('invoice_id', params.id)
      .order('version_number', { ascending: false }),
  ]);

  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link href={`/invoices/${params.id}`} className="text-sm text-slate-500 hover:underline">
        &larr; Back to invoice
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-slate-900">Version history — {invoice.invoice_number}</h1>

      <div className="mt-6 space-y-3">
        {(versions ?? []).map((v: any) => (
          <Card key={v.id}>
            <CardBody className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">
                  Version {v.version_number} — {v.change_description || 'Updated'}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {v.profiles?.name ?? 'Unknown'} &middot; {new Date(v.edited_at).toLocaleString('en-IN')}
                </p>
              </div>
              {v.data_json?.total !== undefined && (
                <span className="whitespace-nowrap text-sm font-medium text-slate-700">
                  {formatCurrency(v.data_json.total)}
                </span>
              )}
            </CardBody>
          </Card>
        ))}
        {(versions ?? []).length === 0 && (
          <Card>
            <CardBody className="py-8 text-center text-sm text-slate-500">No version history yet.</CardBody>
          </Card>
        )}
      </div>
    </div>
  );
}
