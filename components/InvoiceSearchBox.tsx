'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/Input';

export default function InvoiceSearchBox({ initialValue }: { initialValue?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialValue ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set('search', value.trim());
    } else {
      params.delete('search');
    }
    router.push(`/invoices?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full sm:w-72">
      <Input
        aria-label="Search invoices"
        placeholder="Search invoice #, buyer, notes…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
    </form>
  );
}
