import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, generateToken, setTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // 从请求头获取令牌
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') 
      ? authHeader.substring(7) 
      : null

    if (!token) {
      return NextResponse.json(
        { success: false, error: '未提供令牌' },
        { status: 401 }
      )
    }

    // 验证令牌
    const payload = verifyToken(token)
    
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效或已过期' },
        { status: 401 }
      )
    }

    // 检查用户是否存在
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: '用户不存在' },
        { status: 401 }
      )
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, error: '账户已被禁用' },
        { status: 401 }
      )
    }

    // 生成新令牌
    const newToken = generateToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      teamId: user.teamId || undefined,
    })

    // 设置新令牌Cookie
    setTokenCookie(newToken)

    return NextResponse.json({
      success: true,
      data: { token: newToken },
      message: '令牌刷新成功',
    })
  } catch (error) {
    console.error('刷新令牌错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
