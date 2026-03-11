import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { recordInteraction } from '@/lib/interests';
import type { InteractionType } from '@/types';

const VALID_TYPES: InteractionType[] = ['open', 'read_pct', 'bookmark', 'share', 'upvote', 'downvote', 'skip'];

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { articleId, type, value } = body;

    if (!articleId || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json({ error: 'Invalid interaction type' }, { status: 400 });
    }

    await recordInteraction(session.user.id, articleId, type, value);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Interaction error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
