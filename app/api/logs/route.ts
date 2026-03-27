import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '../_lib/backend';

/**
 * GET /api/logs
 * Forwards logs requests to the Flask backend.
 */
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const username = searchParams.get('username');
        
        const BACKEND_URL = getBackendUrl();
        const url = new URL(`${BACKEND_URL}/logs`);
        if (username) url.searchParams.append('username', username);

        const res = await fetch(url.toString(), {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });

        const data = await res.json();

        if (res.ok) {
            return NextResponse.json(data);
        }

        return NextResponse.json(
            { error: data.error || 'Failed to fetch logs' },
            { status: res.status }
        );
    } catch (err) {
        console.error('Logs proxy error:', err);
        return NextResponse.json({ error: 'Logs service unavailable' }, { status: 503 });
    }
}
