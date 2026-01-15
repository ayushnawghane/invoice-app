import { NextRequest, NextResponse } from 'next/server';
import { UserModel } from '@/lib/models/User';
import { AuditLogModel } from '@/lib/models/AuditLog';
import { verifyPassword, generateJWT } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await UserModel.findByEmail(email);

    if (!user || !(await verifyPassword(password, user.password))) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    await UserModel.updateLastLogin(user.id);

    const token = generateJWT({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    await AuditLogModel.create({
      user_id: user.id,
      action: 'user_login',
      details: `User logged in with email ${email}`,
      ip_address: request.headers.get('x-forwarded-for') || request.ip || undefined,
      user_agent: request.headers.get('user-agent') || undefined,
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      token,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Login failed' },
      { status: 500 }
    );
  }
}
