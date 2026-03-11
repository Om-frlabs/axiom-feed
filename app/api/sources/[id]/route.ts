import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const { isActive } = await request.json();

    await prisma.userSource.update({
      where: {
        userId_sourceId: {
          userId: session.user.id,
          sourceId: id,
        },
      },
      data: { isActive },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Source toggle error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.userSource.delete({
      where: {
        userId_sourceId: {
          userId: session.user.id,
          sourceId: id,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Source delete error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
