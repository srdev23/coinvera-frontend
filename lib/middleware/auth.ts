// utils/authMiddleware.js
import jwt from 'jsonwebtoken';
import { NextRequest, NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET as string;

export function withAuth(handler: any) {
  return async (req: NextRequest) => {
    // Extract token from headers (Bearer token)
    const authHeader = req.headers.get('authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: No token provided' },
        { status: 401 }
      );
    }

    try {
      // Verify token (example using JWT)
      const decoded = verifyJWT(token); // Replace with your auth logic (JWT, Firebase, etc.)
      //@ts-ignore
      req.userId = decoded.userId;

      // Proceed to the actual API handler
      return handler(req);
    } catch (error) {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid token' },
        { status: 401 }
      );
    }
  };
}

function verifyJWT(token: string) {
  // Example: JWT verification
  return jwt.verify(token, JWT_SECRET)
}