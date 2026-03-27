import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/src/models/user';

// PUT /api/user/profile
export async function PUT(request: NextRequest) {
    try {
        await dbConnect();
        
        // This could come from a verified JWT token in headers
        // For simplicity, we assume we receive 'userId' in the JSON body,
        // but in a real-world app, you should securely get `userId` from the decoded session token.
        const body = await request.json();
        const { userId, DisplayName, Location, Photo, email } = body;

        if (!userId) {
            return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
        }

        const updateData: any = {};

        // Simple Regex Email Validation Check
        if (email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                return NextResponse.json(
                    { error: 'Invalid email format' },
                    { status: 400 }
                );
            }
            // Add email to update if it's valid, but ensure unique constraint isn't violated
            // Usually, updating an email is a more complex flow, but keeping it simple per requirement
            updateData.email = email;
        }

        if (DisplayName) updateData.username = DisplayName;
        if (Location) updateData.location = Location;
        if (Photo) updateData.profilePhotoUrl = Photo;

        if (Object.keys(updateData).length === 0) {
            return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
        }

        // Avoid accidental password updates if users send malicious payload
        if (body.password) {
            delete updateData.password;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (err) {
        console.error('Profile Update error:', err);
        return NextResponse.json(
            { error: 'Internal server error while updating profile' },
            { status: 500 }
        );
    }
}
