import { NextRequest, NextResponse } from 'next/server';
import { InvoiceModel } from '@/lib/models/Invoice';
import { withAuth } from '@/lib/middleware';

async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const versions = await InvoiceModel.getVersions(params.id);
    return NextResponse.json({ versions });
  } catch (error: any) {
    console.error('Fetch versions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch versions' },
      { status: 500 }
    );
  }
}

export const GET = withAuth(GET);
