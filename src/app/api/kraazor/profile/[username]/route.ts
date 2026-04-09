import { NextRequest, NextResponse } from 'next/server';

const KRAAZOR_PROFILE_URL = 'https://kraazor.com/api/get-tiktok-profile';
const KRAAZOR_BEARER_TOKEN = process.env.KRAAZOR_BEARER_TOKEN || '';

export const maxDuration = 10;
export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const trimmed = (username || '').replace(/^@/, '').trim();

  if (!trimmed) {
    return NextResponse.json({ error: 'Username is required' }, { status: 400 });
  }

  if (!KRAAZOR_BEARER_TOKEN) {
    return NextResponse.json(
      { error: 'Kraazor API token not configured' },
      { status: 500 }
    );
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(KRAAZOR_PROFILE_URL, {
      method: 'POST',
      headers: {
        'authorization': `Bearer ${KRAAZOR_BEARER_TOKEN}`,
        'content-type': 'application/json',
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      body: JSON.stringify({ username: trimmed }),
      signal: controller.signal,
      cache: 'no-store',
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `Kraazor API returned ${response.status}`, details: text },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to fetch profile from Kraazor', details: message }, { status: 502 });
  }
}
