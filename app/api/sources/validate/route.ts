import { NextResponse } from 'next/server';
import { validateFeedUrl } from '@/lib/rss';

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    const result = await validateFeedUrl(url);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Validate error:', error);
    return NextResponse.json({ valid: false, error: 'Validation failed' }, { status: 500 });
  }
}
