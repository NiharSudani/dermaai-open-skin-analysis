import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/src/models/user';

export async function GET(request: NextRequest) {
    try {
        await dbConnect();

        // Optional: add auth logic here to verify admin role using JWT token
        const authHeader = request.headers.get('authorization');
        // Example check:
        // if (!authHeader) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // Retrieve all users excluding their passwords
        const users = await User.find({}, '-password').sort({ accountCreatedDate: -1 });

        return NextResponse.json({
            users,
            totalCount: users.length
        });
    } catch (err) {
        console.error('Admin Fetch Users error:', err);
        return NextResponse.json(
            { error: 'Internal server error while fetching users' },
            { status: 500 }
        );
    }
}
