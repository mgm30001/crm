import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { hashPassword, generateToken, setTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name } = body

    // 验证必填字段
    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, error: '邮箱、密码和名称都是必填项' },
        { status: 400 }
      )
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: '请输入有效的邮箱地址' },
        { status: 400 }
      )
    }

    // 验证密码强度
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, error: '密码长度至少为8个字符' },
        { status: 400 }
      )
    }

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: '该邮箱已被注册' },
        { status: 409 }
      )
    }

    // 加密密码
    const hashedPassword = await hashPassword(password)

    // 创建用户（第一个注册用户为管理员）
    const userCount = await prisma.user.count()
    const role = userCount === 0 ? 'ADMIN' : 'SALES'

    // 创建用户（不关联团队）
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role,
      },
    })

    // 如果是第一个用户，创建默认团队并设为团队经理
    if (userCount === 0) {
      const team = await prisma.team.create({
        data: {
          name: `${name}的团队`,
          description: '默认团队',
          managerId: user.id,
        },
      })
      
      // 更新用户的团队ID
      await prisma.user.update({
        where: { id: user.id },
        data: { teamId: team.id },
      })
      
      user.teamId = team.id
    }

    // 生成JWT令牌
    const token = generateToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      teamId: user.teamId || undefined,
    })

    // 设置Cookie
    setTokenCookie(token)

    // 返回用户信息（不包含密码）
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      success: true,
      data: {
        user: userWithoutPassword,
        token,
      },
      message: '注册成功',
    })
  } catch (error) {
    console.error('注册错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
