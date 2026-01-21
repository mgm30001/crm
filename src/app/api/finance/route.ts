import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

// GET /api/finance - 获取财务列表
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

    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const designerId = searchParams.get('designerId') || ''
    const contractorId = searchParams.get('contractorId') || ''

    // 构建查询条件
    const where: Record<string, unknown> = {}

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { propertyAddress: { contains: search } },
        { customer: { name: { contains: search } } },
      ]
    }

    if (designerId) {
      where.designerId = designerId
    }

    if (contractorId) {
      where.contractorId = contractorId
    }

    // 获取项目列表
    const [projects, total] = await Promise.all([
      prisma.decorationProject.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: {
            select: {
              id: true,
              name: true,
              phone: true,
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
          owner: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.decorationProject.count({ where }),
    ])

    // 计算财务汇总
    const summary = await prisma.decorationProject.aggregate({
      where,
      _sum: {
        budget: true,
      },
      _avg: {
        budget: true,
        progress: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        projects: projects.map(p => ({
          id: p.id,
          name: p.name,
          type: p.type,
          propertyType: p.propertyType,
          propertyAddress: p.propertyAddress,
          propertyArea: p.propertyArea,
          budget: p.budget,
          designFee: (p as any).designFee,
          constructionFee: (p as any).constructionFee,
          status: p.status,
          phase: p.phase,
          progress: p.progress,
          startDate: p.startDate,
          expectedEndDate: p.expectedEndDate,
          createdAt: p.createdAt,
          customer: p.customer,
          designer: p.designer,
          contractor: p.contractor,
          owner: p.owner,
        })),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        summary: {
          totalBudget: summary._sum.budget || 0,
          avgBudget: summary._avg.budget || 0,
          avgProgress: summary._avg.progress || 0,
        },
      },
    })
  } catch (error) {
    console.error('获取财务列表失败:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
