import { NextRequest, NextResponse } from 'next/server';
import { getBackendUrl } from '../../_lib/backend';

/**
 * POST /api/auth/verify-otp
 * Forwards OTP verification requests to the Flask backend.
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        
        const BACKEND_URL = getBackendUrl();

        const res = await fetch(`${BACKEND_URL}/auth/verify-otp`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const data = await res.json();

        if (res.ok) {
            return NextResponse.json(data);
        }

        return NextResponse.json(
            { error: data.error || 'Verification failed' },
            { status: res.status }
        );
    } catch (err) {
        console.error('OTP verify proxy error:', err);
        return NextResponse.json({ error: 'Authentication service unavailable' }, { status: 503 });
    }
}
