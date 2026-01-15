import { NextRequest, NextResponse } from 'next/server';
import { InvoiceModel } from '@/lib/models/Invoice';
import { withAuth } from '@/lib/middleware';

async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await InvoiceModel.restore(params.id);
    return NextResponse.json({ message: 'Invoice restored' });
  } catch (error: any) {
    console.error('Restore invoice error:', error);
    return NextResponse.json(
      { error: 'Failed to restore invoice' },
      { status: 500 }
    );
  }
}

export const POST = withAuth(POST, ['admin']);
