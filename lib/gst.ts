import type { TaxType } from '@/lib/types';

export const STANDARD_GST_RATES = [0, 5, 12, 18, 28] as const;

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar',
  'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka',
  'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
] as const;

export interface GstCalcInput {
  subtotal: number;
  discount: number;
  gstRate: number;
  sellerState?: string | null;
  buyerState?: string | null;
}

export interface GstCalcResult {
  taxType: TaxType;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  taxableAmount: number;
  total: number;
}

/** Auto-derives CGST+SGST (intra-state) vs IGST (inter-state) per Indian GST rules. */
export function computeGst({ subtotal, discount, gstRate, sellerState, buyerState }: GstCalcInput): GstCalcResult {
  const taxableAmount = Math.max(subtotal - (discount || 0), 0);
  const sameState =
    !!sellerState && !!buyerState && sellerState.trim().toLowerCase() === buyerState.trim().toLowerCase();

  const taxType: TaxType = sameState ? 'cgst_sgst' : 'igst';

  if (taxType === 'cgst_sgst') {
    const half = gstRate / 2;
    const cgstAmount = round2((taxableAmount * half) / 100);
    const sgstAmount = round2((taxableAmount * half) / 100);
    return {
      taxType,
      cgstRate: half,
      sgstRate: half,
      igstRate: 0,
      cgstAmount,
      sgstAmount,
      igstAmount: 0,
      taxableAmount,
      total: round2(taxableAmount + cgstAmount + sgstAmount),
    };
  }

  const igstAmount = round2((taxableAmount * gstRate) / 100);
  return {
    taxType,
    cgstRate: 0,
    sgstRate: 0,
    igstRate: gstRate,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount,
    taxableAmount,
    total: round2(taxableAmount + igstAmount),
  };
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
