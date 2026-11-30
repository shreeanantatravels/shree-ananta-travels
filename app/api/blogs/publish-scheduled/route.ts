import { NextResponse } from 'next/server';
import connectDB from '@/lib/db/connect';
import Blog from '@/lib/db/models/Blog';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await connectDB();
    const now = new Date();
    const result = await Blog.updateMany(
      { status: 'scheduled', scheduledAt: { $lte: now } },
      { $set: { status: 'published', publishedAt: now } }
    );
    return NextResponse.json({
      success: true,
      modifiedCount: result.modifiedCount,
      timestamp: now.toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to publish scheduled blogs' },
      { status: 500 }
    );
  }
}

export async function GET() {
  // Support GET for simple monitoring or external cron pings
  return POST();
}

