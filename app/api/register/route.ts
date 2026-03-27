import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import dbConnect from '@/lib/mongodb';
import User from '@/src/models/user';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
    try {
        await dbConnect();

        // Process multipart/form-data
        const formData = await request.formData();
        
        const username = formData.get('username') as string;
        const email = formData.get('email') as string;
        const password = formData.get('password') as string;
        const confirmPassword = formData.get('confirmPassword') as string;
        const role = formData.get('role') as string || 'user';
        
        // Health metadata
        const name = formData.get('name') as string;
        const age = formData.get('age') as string;
        const skinType = formData.get('skinType') as string;
        const location = formData.get('location') as string;
        const gender = formData.get('gender') as string;
        
        // File handling
        const file = formData.get('profilePhoto') as File | null;

        // Basic validation
        if (!username || !email || !password || !confirmPassword) {
            return NextResponse.json(
                { error: 'Username, email, password, and confirm password are required' },
                { status: 400 }
            );
        }

        if (password !== confirmPassword) {
            return NextResponse.json(
                { error: 'Passwords do not match' },
                { status: 400 }
            );
        }

        // Check for duplicate email
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { error: 'Email already exists' },
                { status: 400 }
            );
        }

        // Handle File Upload if exists
        let profilePhotoPath = '';
        if (file && file.size > 0 && typeof file !== 'string') {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);
            
            // Create the directory if it doesn't exist natively
            const uploadDir = join(process.cwd(), 'public', 'uploads');
            await mkdir(uploadDir, { recursive: true });
            
            // Generate unique filename
            const filename = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
            const filepath = join(uploadDir, filename);
            
            await writeFile(filepath, buffer);
            profilePhotoPath = `/uploads/${filename}`;
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the user
        const newUser = await User.create({
            username: name || username,
            email,
            password: hashedPassword,
            role,
            gender,
            age: age ? parseInt(age) : undefined,
            skinType,
            location,
            profilePhoto: profilePhotoPath,
        });

        return NextResponse.json(
            { message: 'User created successfully', userId: newUser._id, profilePhoto: profilePhotoPath },
            { status: 201 }
        );
    } catch (err) {
        console.error('Registration error:', err);
        return NextResponse.json(
            { error: 'Registration failed' },
            { status: 500 }
        );
    }
}
