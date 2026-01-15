import { NextRequest, NextResponse } from 'next/server';
import { verifyJWT } from '@/lib/auth';

export function withAuth(handler: Function, roles: string[] = []) {
  return async (request: NextRequest, ...args: any[]) => {
    try {
      const authHeader = request.headers.get('authorization');
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json(
          { error: 'No token provided' },
          { status: 401 }
        );
      }

      const token = authHeader.substring(7);
      const decoded = verifyJWT(token);

      if (roles.length > 0 && !roles.includes(decoded.role)) {
        return NextResponse.json(
          { error: 'Insufficient permissions' },
          { status: 403 }
        );
      }

      request['user'] = decoded;
      return handler(request, ...args);
    } catch (error: any) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }
  };
}
