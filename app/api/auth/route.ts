import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dbConnect from '@/lib/mongodb';
import User from '@/src/models/user';
import { getJwtSecret } from '@/lib/server-env';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { authenticated: false, error: 'Email/Username and password are required' },
                { status: 400 }
            );
        }

        const JWT_SECRET = getJwtSecret();

        // Custom Admin Logic
        if (email === 'admin' && password === 'admin123') {
            const token = jwt.sign({ id: 'admin', email: 'admin', role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
            return NextResponse.json({
                authenticated: true,
                username: 'admin',
                role: 'admin',
                token,
            });
        }

        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return NextResponse.json(
                { authenticated: false, error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password as string);
        if (!isMatch) {
            return NextResponse.json(
                { authenticated: false, error: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // Create JWT
        const payload = {
            id: user._id,
            email: user.email,
            role: user.role,
        };

        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });

        return NextResponse.json({
            authenticated: true,
            username: user.username,
            role: user.role,
            token, // Depending on the frontend impl, we pass it back or set a cookie.
        });
    } catch (err) {
        console.error('Auth error:', err);
        return NextResponse.json(
            { error: 'Authentication service unavailable' },
            { status: 500 }
        );
    }
}
