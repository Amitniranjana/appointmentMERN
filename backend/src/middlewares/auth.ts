import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
}

interface TokenPayload extends JwtPayload {
  id: string;
}

// Verify JWT from httpOnly cookie or Authorization header
const auth = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : undefined;

  const token = req.cookies?.token || bearerToken;
  if (!token) {
    return res.status(401).json({ message: "Authentication required. Please sign in." });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return res.status(500).json({ message: "Server authentication configuration error." });
  }

  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    if (!decoded?.id) {
      return res.status(401).json({ message: "Invalid authentication token." });
    }

    req.userId = decoded.id;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token. Please sign in again." });
  }
};

export default auth;