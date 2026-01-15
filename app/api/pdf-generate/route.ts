import { NextRequest, NextResponse } from 'next/server';
import { renderToStream } from '@react-pdf/renderer';

export async function POST(request: NextRequest) {
  try {
    const { Component, props } = await request.json();
    const React = await import('react');
    const { renderToStream } = await import('@react-pdf/renderer');

    const component = React.createElement(Component, props);
    const stream = await renderToStream(component);

    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    const buffer = Buffer.concat(chunks);

    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
      },
    });
  } catch (error: any) {
    console.error('PDF render error:', error);
    return NextResponse.json(
      { error: 'Failed to render PDF' },
      { status: 500 }
    );
  }
}
