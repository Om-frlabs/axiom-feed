import { NextResponse } from 'next/server';
import { triggerIngestion } from '@/lib/cron';

export async function POST(request: Request) {
  try {
    // Verify ingest secret
    const { searchParams } = new URL(request.url);
    const secret = searchParams.get('secret') || request.headers.get('x-ingest-secret');

    if (secret !== process.env.INGEST_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const result = await triggerIngestion();
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Ingestion failed';
    console.error('Ingest error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
