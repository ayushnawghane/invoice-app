import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import type { Client } from '@/lib/types';

export default async function ClientsPage() {
  const supabase = createClient();
  const { data: clients } = await supabase.from('clients').select('*').order('name', { ascending: true });

  const list = (clients ?? []) as Client[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Clients</h1>
          <p className="mt-1 text-sm text-slate-500">Reusable buyer profiles for faster invoicing.</p>
        </div>
        <Link href="/clients/new">
          <Button>New client</Button>
        </Link>
      </div>

      {list.length === 0 ? (
        <Card>
          <CardBody className="py-12 text-center text-sm text-slate-500">No clients yet.</CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {list.map((c) => (
            <Link key={c.id} href={`/clients/${c.id}/edit`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardBody>
                  <h3 className="font-semibold text-slate-900">{c.name}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {c.city}, {c.state}
                  </p>
                  {c.gstin && <p className="mt-1 text-xs text-slate-400">GSTIN: {c.gstin}</p>}
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
