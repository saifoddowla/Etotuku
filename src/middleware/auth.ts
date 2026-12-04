/**
 * @license
 * Akhanei (এখানেই) — Server-Side Cryptographic Session Authentication & RBAC Middleware
 */

import fs from 'node:fs';
import path from 'node:path';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { getUserByUid } from '../db/users.ts';

export const SESSION_COOKIE_NAME = 'akhanei_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface DecodedSessionToken {
  uid: string;
  email: string;
  name?: string;
  role: string;
  iat: number;
  exp: number;
}

export interface AuthenticatedDbUser {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  roles: string[];
  avatarUrl?: string | null;
  walletBalancePaisa: number;
  isKycVerified: boolean;
  vendorStatus?: string | null;
  advertiserKycStatus?: string | null;
  referralCode: string;
  createdAt?: string | Date;
}

export interface AuthRequest extends Request {
  user?: DecodedSessionToken;
  dbUser?: AuthenticatedDbUser;
}

let cachedSessionSecret: Buffer | null = null;

function getSessionSecret(): Buffer {
  if (cachedSessionSecret) return cachedSessionSecret;

  const envSecret = (process.env.SESSION_SECRET || '').trim();
  if (envSecret.length >= 32) {
    cachedSessionSecret = Buffer.from(envSecret, 'utf8');
    return cachedSessionSecret;
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  const secretPath = path.join(dataDir, '.auth.secret');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (fs.existsSync(secretPath)) {
    const raw = fs.readFileSync(secretPath, 'utf8').trim();
    if (raw.length >= 32) {
      cachedSessionSecret = Buffer.from(raw, 'hex');
      return cachedSessionSecret;
    }
  }
  const generated = randomBytes(48).toString('hex');
  fs.writeFileSync(secretPath, generated, { encoding: 'utf8', mode: 0o600 });
  cachedSessionSecret = Buffer.from(generated, 'hex');
  return cachedSessionSecret;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt$')) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = scryptSync(password, salt, expected.length);
    if (expected.length !== actual.length) return false;
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signSessionToken(payload: { uid: string; email: string; role: string }): string {
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + SESSION_TTL_SECONDS;
  const headerPart = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const bodyPart = base64UrlEncode(
    JSON.stringify({
      uid: payload.uid,
      email: payload.email,
      role: payload.role,
      iat,
      exp
    })
  );
  const signingInput = `${headerPart}.${bodyPart}`;
  const signature = createHmac('sha256', getSessionSecret()).update(signingInput).digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifySessionToken(token: string): DecodedSessionToken | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerPart, bodyPart, sigPart] = parts;
  if (!headerPart || !bodyPart || !sigPart) return null;

  try {
    const signingInput = `${headerPart}.${bodyPart}`;
    const expectedSig = base64UrlEncode(createHmac('sha256', getSessionSecret()).update(signingInput).digest());
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    const actualBuf = Buffer.from(sigPart, 'utf8');
    if (expectedBuf.length !== actualBuf.length || !timingSafeEqual(expectedBuf, actualBuf)) {
      return null;
    }

    const decoded = JSON.parse(base64UrlDecode(bodyPart)) as DecodedSessionToken;
    if (!decoded?.uid || !decoded?.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const candidate = authHeader.slice('Bearer '.length).trim();
    if (candidate && candidate !== 'session-cookie' && candidate.includes('.')) {
      return candidate;
    }
  }
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE_NAME]) {
    return cookies[SESSION_COOKIE_NAME];
  }
  return null;
}

export function setSessionCookie(res: Response, token: string): void {
  const maxAge = SESSION_TTL_SECONDS;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`
  );
}

export function clearSessionCookie(res: Response): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
  );
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const token = extractSessionToken(req);
  if (!token) {
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: লগইন টোকেন পাওয়া যায়নি।' });
  }

  const decoded = verifySessionToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: সেশন সঠিক নয় বা মেয়াদ শেষ হয়েছে।' });
  }

  try {
    const dbUser = await getUserByUid(decoded.uid);
    if (!dbUser) {
      return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: অ্যাকাউন্ট পাওয়া যায়নি।' });
    }
    req.user = decoded;
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Error verifying session user:', error);
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: সেশন যাচাই ব্যর্থ।' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const token = extractSessionToken(req);
  if (!token) {
    return next();
  }

  const decoded = verifySessionToken(token);
  if (!decoded) {
    return next();
  }

  try {
    const dbUser = await getUserByUid(decoded.uid);
    if (dbUser) {
      req.user = decoded;
      req.dbUser = dbUser;
    }
  } catch {
    // Guests proceed cleanly
  }
  next();
};

export const hasAnyRole = (dbUser: AuthenticatedDbUser | undefined, allowedRoles: string[]): boolean => {
  if (!dbUser) return false;
  const userRoles = new Set<string>([dbUser.role, ...(dbUser.roles || [])]);
  return allowedRoles.some(r => userRoles.has(r));
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.dbUser) {
      return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: লগইন আবশ্যক।' });
    }
    if (!hasAnyRole(req.dbUser, allowedRoles)) {
      return res.status(403).json({ error: 'প্রবেশাধিকার সংরক্ষিত: আপনার পর্যাপ্ত অনুমতি নেই।' });
    }
    next();
  };
};

export const requireMasterRoot = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser) {
    return res.status(401).json({ error: 'অননুমোদিত প্রবেশ: লগইন আবশ্যক।' });
  }
  const normalizedEmail = (req.dbUser.email || '').trim().toLowerCase();
  if (!hasAnyRole(req.dbUser, ['master_super_admin']) && normalizedEmail !== 'saifoddowla@gmail.com') {
    return res.status(403).json({ error: 'শুধুমাত্র মাস্টার সুপার অ্যাডমিন (/master-root) এই সেকশনে প্রবেশ করতে পারবেন।' });
  }
  next();
};
