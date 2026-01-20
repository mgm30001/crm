import bcrypt from 'bcryptjs'
import jwt, { SignOptions } from 'jsonwebtoken'
import { cookies } from 'next/headers'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = 60 * 60 * 24 * 7 // 7天，单位：秒

export interface TokenPayload {
  userId: string
  email: string
  name: string
  role: string
  teamId?: string
}

/**
 * 密码加密
 */
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

/**
 * 密码验证
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * 生成JWT令牌
 */
export function generateToken(payload: TokenPayload): string {
  const options: SignOptions = {
    expiresIn: JWT_EXPIRES_IN,
  }
  return jwt.sign(payload, JWT_SECRET, options)
}

/**
 * 验证JWT令牌
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload
  } catch {
    return null
  }
}

/**
 * 从请求头提取令牌
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.substring(7)
}

/**
 * 设置HTTP-only Cookie中的令牌
 */
export function setTokenCookie(token: string): void {
  cookies().set('auth_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7天
    path: '/',
  })
}

/**
 * 清除令牌Cookie
 */
export function clearTokenCookie(): void {
  cookies().delete('auth_token')
}

/**
 * 获取当前请求的令牌
 */
export function getTokenFromCookie(): string | null {
  const token = cookies().get('auth_token')?.value
  return token || null
}

/**
 * 获取当前用户信息
 */
export async function getCurrentUser(): Promise<TokenPayload | null> {
  const token = getTokenFromCookie()
  if (!token) {
    return null
  }
  return verifyToken(token)
}
