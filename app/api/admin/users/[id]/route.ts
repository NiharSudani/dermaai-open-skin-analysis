import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import User from '@/src/models/user';
import { getJwtSecret } from '@/lib/server-env';

// PUT /api/admin/users/[id]
export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        
        // Next.js 15+ best practice for dynamic params
        const { id } = await context.params;
        const body = await request.json();

        // 1. "isAdmin" Middleware Implementation for Next.js
        const authHeader = request.headers.get('Authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Permission Denied: No Token' }, { status: 401 });
        }

        const token = authHeader.split(' ')[1];
        try {
            const JWT_SECRET = getJwtSecret();
            const decoded = jwt.verify(token, JWT_SECRET) as { role: string };
            
            if (decoded.role !== 'admin') {
                return NextResponse.json({ error: 'Permission Denied: Admins Only' }, { status: 403 });
            }
        } catch (err) {
            return NextResponse.json({ error: 'Permission Denied: Invalid Token' }, { status: 401 });
        }
        // End Middleware

        // Ensure we don't accidentally update the password this way unless intended,
        // or we hash it first. For this example, we'll exclude password updates here.
        if (body.password) {
            delete body.password; 
        }

        const updatedUser = await User.findByIdAndUpdate(
            id,
            { $set: body },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            message: 'User updated successfully',
            user: updatedUser
        });
    } catch (err) {
        console.error('Admin Update User error:', err);
        return NextResponse.json(
            { error: 'Internal server error while updating user' },
            { status: 500 }
        );
    }
}

// DELETE /api/admin/users/[id]
export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        
        const { id } = await context.params;

        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'User deleted successfully' });
    } catch (err) {
        console.error('Admin Delete User error:', err);
        return NextResponse.json(
            { error: 'Internal server error while deleting user' },
            { status: 500 }
        );
    }
}
