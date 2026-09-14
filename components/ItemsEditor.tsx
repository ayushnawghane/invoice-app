'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';

export interface ItemRow {
  key: string;
  description: string;
  hsn_code: string;
  unit: string;
  quantity: string;
  rate: string;
}

export function newItemRow(): ItemRow {
  return {
    key: crypto.randomUUID(),
    description: '',
    hsn_code: '',
    unit: '',
    quantity: '1',
    rate: '0',
  };
}

interface ItemsEditorProps {
  items: ItemRow[];
  onChange: (items: ItemRow[]) => void;
  currency?: string;
}

export default function ItemsEditor({ items, onChange, currency = 'INR' }: ItemsEditorProps) {
  const update = (key: string, patch: Partial<ItemRow>) => {
    onChange(items.map((it) => (it.key === key ? { ...it, ...patch } : it)));
  };

  const remove = (key: string) => {
    if (items.length === 1) return;
    onChange(items.filter((it) => it.key !== key));
  };

  const add = () => onChange([...items, newItemRow()]);

  return (
    <div className="space-y-3">
      <div className="hidden gap-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid sm:grid-cols-[1fr_100px_90px_80px_110px_110px_36px]">
        <span>Description</span>
        <span>HSN/SAC</span>
        <span>Unit</span>
        <span>Qty</span>
        <span>Rate</span>
        <span>Amount</span>
        <span />
      </div>

      <AnimatePresence initial={false}>
        {items.map((item) => {
          const amount = (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
          return (
            <motion.div
              key={item.key}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_100px_90px_80px_110px_110px_36px] sm:items-center sm:border-none sm:p-0"
            >
              <div className="col-span-2 sm:col-span-1">
                <Input
                  aria-label="Description"
                  placeholder="Item description"
                  value={item.description}
                  onChange={(e) => update(item.key, { description: e.target.value })}
                  required
                />
              </div>
              <Input
                aria-label="HSN/SAC"
                placeholder="HSN"
                value={item.hsn_code}
                onChange={(e) => update(item.key, { hsn_code: e.target.value })}
              />
              <Input
                aria-label="Unit"
                placeholder="pcs"
                value={item.unit}
                onChange={(e) => update(item.key, { unit: e.target.value })}
              />
              <Input
                aria-label="Quantity"
                type="number"
                min="0"
                step="any"
                value={item.quantity}
                onChange={(e) => update(item.key, { quantity: e.target.value })}
              />
              <Input
                aria-label="Rate"
                type="number"
                min="0"
                step="any"
                value={item.rate}
                onChange={(e) => update(item.key, { rate: e.target.value })}
              />
              <div className="flex items-center justify-between text-sm font-medium text-slate-700 sm:justify-end">
                <span className="sm:hidden">Amount</span>
                {formatCurrency(amount, currency)}
              </div>
              <button
                type="button"
                onClick={() => remove(item.key)}
                disabled={items.length === 1}
                className="justify-self-end rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Remove item"
              >
                ✕
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>

      <Button type="button" variant="secondary" size="sm" onClick={add}>
        + Add item
      </Button>
    </div>
  );
}
