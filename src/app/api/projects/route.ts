import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'
import { PAGINATION } from '@/lib/constants'

// 获取项目列表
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
    const phase = searchParams.get('phase')
    const designStage = searchParams.get('designStage')
    const constructionStage = searchParams.get('constructionStage')
    const customerId = searchParams.get('customerId')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc'

    // 构建排序条件
    const getOrderBy = () => {
      switch (sortBy) {
        case 'designer':
          return { designer: { name: sortOrder } }
        case 'contractor':
          return { contractor: { name: sortOrder } }
        default:
          return { [sortBy]: sortOrder }
      }
    }

    // 构建查询条件
    const where: Record<string, unknown> = {}

    // 非管理员只能查看自己团队的项目
    if (payload.role !== 'ADMIN' && payload.role !== 'MANAGER') {
      where.OR = [
        { ownerId: payload.userId },
        { teamId: payload.teamId },
        { designerId: payload.userId },
        { contractorId: payload.userId },
      ]
    }

    if (customerId) {
      where.customerId = customerId
    }

    if (status) {
      where.status = status
    }

    if (phase) {
      where.phase = phase
    }

    if (designStage) {
      where.designStage = designStage
    }

    if (constructionStage) {
      where.constructionStage = constructionStage
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { propertyAddress: { contains: search, mode: 'insensitive' } },
            { customer: { name: { contains: search, mode: 'insensitive' } } },
          ],
        },
      ]
    }

    // 获取项目列表
    const [projects, total] = await Promise.all([
      prisma.decorationProject.findMany({
        where,
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
              email: true,
            },
          },
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          designer: {
            select: {
              id: true,
              name: true,
            },
          },
          contractor: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: getOrderBy(),
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.decorationProject.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        projects,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取项目列表错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 创建项目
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
        { success: false, error: '项目名称为必填项' },
        { status: 400 }
      )
    }

    if (!body.customerId) {
      return NextResponse.json(
        { success: false, error: '客户为必填项' },
        { status: 400 }
      )
    }

    // 创建项目
    const project = await prisma.decorationProject.create({
      data: {
        name: body.name,
        type: body.type || 'FULL_RENOVATION',
        propertyType: body.propertyType || 'APARTMENT',
        propertyAddress: body.propertyAddress || '',
        propertyArea: body.propertyArea ? parseFloat(body.propertyArea) : 0,
        decorationStyle: body.decorationStyle || null,
        budget: body.budget ? parseFloat(body.budget) : 0,
        designFee: body.designFee ? parseFloat(body.designFee) : null,
        constructionFee: body.constructionFee ? parseFloat(body.constructionFee) : null,
        budgetRange: body.budgetRange || 'RANGE_100K_200K',
        status: body.status || 'PLANNING',
        phase: body.phase || 'DESIGN',
        designStage: body.designStage || null,
        constructionStage: body.constructionStage || null,
        stage: body.stage || 'MEASUREMENT',
        progress: body.progress ? parseInt(body.progress) : 0,
        startDate: body.startDate ? new Date(body.startDate) : null,
        expectedEndDate: body.expectedEndDate ? new Date(body.expectedEndDate) : null,
        notes: body.notes || null,
        customerId: body.customerId,
        ownerId: payload.userId,
        teamId: payload.teamId,
        designerId: body.designerId || null,
        contractorId: body.contractorId || null,
      } as any,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: project,
      message: '项目创建成功',
    })
  } catch (error) {
    console.error('创建项目错误:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    const errorStack = error instanceof Error ? error.stack : ''
    return NextResponse.json(
      { success: false, error: `服务器错误: ${errorMessage}`, details: errorStack },
      { status: 500 }
    )
  }
}
