import { NextRequest, NextResponse } from 'next/server';
import { UserModel } from '@/lib/models/User';
import { AuditLogModel } from '@/lib/models/AuditLog';
import { hashPassword, generateJWT } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, role = 'viewer' } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const user = await UserModel.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await AuditLogModel.create({
      user_id: user.id,
      action: 'user_registered',
      details: `User registered with email ${email}`,
      ip_address: request.headers.get('x-forwarded-for') || request.ip || undefined,
      user_agent: request.headers.get('user-agent') || undefined,
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      { user: userWithoutPassword },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Registration failed', details: error.message },
      { status: 500 }
    );
  }
}
