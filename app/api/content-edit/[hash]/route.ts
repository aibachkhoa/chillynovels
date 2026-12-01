import { NextRequest, NextResponse } from 'next/server';
import { backblazeService } from '../../../lib/backblazeService';
import { requireAdmin } from '../../../lib/serverAuth';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ hash: string }> }
) {
  try {
    const { hash } = await context.params;

    if (!hash) {
      return NextResponse.json(
        { error: 'Hash is required' },
        { status: 400 }
      );
    }

    const content = await backblazeService.getContent(hash);

    if (!content) {
      return NextResponse.json(
        { error: 'Content not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ content });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch content', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ hash: string }> }
) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { hash } = await context.params;

    if (!hash || !/^[a-f0-9]{32}$/i.test(hash)) {
      return NextResponse.json(
        { error: 'Invalid hash' },
        { status: 400 }
      );
    }

    const { content } = await request.json();

    if (!content) {
      return NextResponse.json(
        { error: 'Content is required' },
        { status: 400 }
      );
    }

    const result = await backblazeService.uploadContent(hash, content);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Upload failed', details: result.error },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to upload content' },
      { status: 500 }
    );
  }
}

