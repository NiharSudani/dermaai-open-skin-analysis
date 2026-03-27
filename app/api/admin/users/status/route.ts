import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/src/models/user';

// PATCH /api/admin/users/status
export async function PATCH(request: NextRequest) {
    try {
        await dbConnect();

        const body = await request.json();
        const { userId, status } = body;

        if (!userId || !status) {
            return NextResponse.json(
                { error: 'userId and status are required' },
                { status: 400 }
            );
        }

        // We can store status in the 'role' field conceptually,
        // e.g., 'banned', 'suspended', 'user', 'admin'
        // Or we could add an explicit 'status' field to the schema.
        // For this example, we will update a generic status via the spread or specifically if we add it.

        const updateData: any = {};
        if (['suspended', 'banned', 'active'].includes(status.toLowerCase())) {
             // In lieu of a direct 'status' field in the schema constraints from prompt,
             // using role or a dynamic field. Let's assume we update a dynamic 'accountStatus'
             updateData['accountStatus'] = status.toLowerCase();
        } else {
             // Or update the role
             updateData['role'] = status;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, strict: false } // strict: false allows dynamic fields if not in schema
        ).select('-password');

        if (!updatedUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            message: `User status updated to ${status}`,
            user: updatedUser
        });
    } catch (err) {
        console.error('Admin Status Update error:', err);
        return NextResponse.json(
            { error: 'Internal server error while updating user status' },
            { status: 500 }
        );
    }
}
