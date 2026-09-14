import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { CompanyMaster } from '@/lib/types';

export default async function MastersPage() {
  const supabase = createClient();
  const { data: masters } = await supabase
    .from('company_masters')
    .select('*')
    .order('created_at', { ascending: false });

  const list = (masters ?? []) as CompanyMaster[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Company Masters</h1>
          <p className="mt-1 text-sm text-slate-500">The issuer profiles printed on your invoices.</p>
        </div>
        <Link href="/masters/new">
          <Button>New master</Button>
        </Link>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">No masters yet.</CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {list.map((m) => (
            <Link key={m.id} href={`/masters/${m.id}/edit`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardBody>
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-slate-900">{m.business_name}</h3>
                    {m.is_default && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        Default
                      </span>
                    )}
                  </div>
                  {m.tagline && <p className="mt-0.5 text-xs text-slate-500">{m.tagline}</p>}
                  <p className="mt-3 text-sm text-slate-600">
                    {m.city}, {m.state}
                  </p>
                  {m.gstin && <p className="mt-1 text-xs text-slate-400">GSTIN: {m.gstin}</p>}
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
