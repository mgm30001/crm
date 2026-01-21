import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'
import { PAGINATION } from '@/lib/constants'

// 获取客户列表
export async function GET(request: NextRequest) {
  try {
    // 验证认证
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效' },
        { status: 401 }
      )
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || String(PAGINATION.DEFAULT_PAGE))
    const limit = parseInt(searchParams.get('limit') || String(PAGINATION.DEFAULT_LIMIT))
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status')
    const type = searchParams.get('type')
    const ownerId = searchParams.get('ownerId')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc'
    const projectStatus = searchParams.get('projectStatus')

    // 构建查询条件
    const where: Record<string, unknown> = {}

    // 非管理员只能查看自己团队的客户
    if (payload.role !== 'ADMIN' && payload.role !== 'MANAGER') {
      where.OR = [
        { ownerId: payload.userId },
        { teamId: payload.teamId },
      ]
    }

    if (ownerId) {
      where.ownerId = ownerId
    }

    if (status) {
      where.status = status
    }

    if (type) {
      where.type = type
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
            { phone: { contains: search, mode: 'insensitive' } },
          ],
        },
      ]
    }

    // 按项目状态筛选
    if (projectStatus) {
      where.projects = {
        some: {
          status: projectStatus,
        },
      }
    }

    // 构建排序
    let orderBy: Record<string, unknown> = { [sortBy]: sortOrder }
    
    // 如果按项目数量排序
    if (sortBy === 'projectCount') {
      orderBy = {
        projects: {
          _count: sortOrder,
        },
      }
    }

    // 获取客户列表
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          projects: {
            select: {
              id: true,
              name: true,
              status: true,
              stage: true,
              progress: true,
              startDate: true,
              expectedEndDate: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
          _count: {
            select: {
              contacts: true,
              deals: true,
              projects: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.customer.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        customers,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取客户列表错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 创建客户
export async function POST(request: NextRequest) {
  try {
    // 验证认证
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效' },
        { status: 401 }
      )
    }

    const body = await request.json()

    // 验证必填字段
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: '客户名称为必填项' },
        { status: 400 }
      )
    }

    // 创建客户
    const customer = await prisma.customer.create({
      data: {
        name: body.name,
        type: body.type || 'INDIVIDUAL',
        industry: body.industry,
        phone: body.phone,
        email: body.email,
        website: body.website,
        address: body.address,
        city: body.city,
        source: body.source,
        status: body.status || 'LEAD',
        notes: body.notes,
        tags: body.tags || [],
        ownerId: payload.userId,
        teamId: payload.teamId,
        // 装修行业特定字段
        decorationType: body.decorationType,
        propertyType: body.propertyType,
        propertyAddress: body.propertyAddress,
        propertyArea: body.propertyArea ? parseFloat(body.propertyArea) : undefined,
        decorationStyle: body.decorationStyle,
        budget: body.budget ? parseFloat(body.budget) : undefined,
        budgetRange: body.budgetRange,
        expectedStartDate: body.expectedStartDate ? new Date(body.expectedStartDate) : undefined,
        expectedEndDate: body.expectedEndDate ? new Date(body.expectedEndDate) : undefined,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: customer,
      message: '客户创建成功',
    })
  } catch (error) {
    console.error('创建客户错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
