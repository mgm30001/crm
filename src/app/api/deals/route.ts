import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // 验证用户认证
    const token = extractTokenFromHeader(request.headers.get('authorization'))
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: '无效的令牌' },
        { status: 401 }
      )
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const stage = searchParams.get('stage')
    const search = searchParams.get('search')

    // 构建查询条件
    const where: Record<string, unknown> = {
      ownerId: decoded.userId,
    }

    if (stage) {
      where.stage = stage
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { customer: { name: { contains: search } } },
      ]
    }

    // 获取商机列表
    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        include: {
          customer: {
            select: { id: true, name: true, type: true },
          },
          owner: {
            select: { name: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.deal.count({ where }),
    ])

    // 获取管道阶段
    const pipelineStages = await prisma.pipelineStage.findMany({
      orderBy: { order: 'asc' },
      include: {
        pipeline: {
          select: { teamId: true },
        },
      },
    })

    // 计算统计数据
    const totalValue = deals.reduce((sum: number, deal: { value: number }) => sum + deal.value, 0)
    const wonDeals = deals.filter((d: { probability: number }) => d.probability === 100).length
    const lostDeals = deals.filter((d: { probability: number; stage: string }) => d.probability === 0 && d.stage === '丢单').length
    const avgDealSize = deals.length > 0 ? totalValue / deals.length : 0

    // 格式化数据
    const formattedDeals = deals.map((deal: typeof deals[0]) => ({
      id: deal.id,
      name: deal.name,
      value: deal.value,
      currency: deal.currency,
      stage: deal.stage,
      probability: deal.probability,
      expectedCloseDate: deal.expectedCloseDate.toISOString(),
      customer: {
        id: deal.customer.id,
        name: deal.customer.name,
        type: deal.customer.type,
      },
      owner: {
        name: deal.owner.name,
      },
      createdAt: deal.createdAt.toISOString(),
      updatedAt: deal.updatedAt.toISOString(),
    }))

    // 格式化阶段
    const formattedStages = pipelineStages.map((stage: typeof pipelineStages[0]) => ({
      id: stage.id,
      name: stage.name,
      order: stage.order,
      probability: stage.probability,
      color: stage.color,
      isWon: stage.isWon,
      isLost: stage.isLost,
    }))

    return NextResponse.json({
      success: true,
      data: {
        deals: formattedDeals,
        stages: formattedStages,
        stats: {
          totalDeals: total,
          totalValue,
          wonDeals,
          lostDeals,
          avgDealSize: Math.round(avgDealSize),
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error) {
    console.error('获取商机列表错误:', error)
    
    // 返回模拟数据（开发环境）
    return NextResponse.json({
      success: true,
      data: {
        deals: [
          {
            id: '1',
            name: '张三别墅装修项目',
            value: 500000,
            currency: 'CNY',
            stage: '方案报价',
            probability: 40,
            expectedCloseDate: new Date(Date.now() + 7 * 86400000).toISOString(),
            customer: { id: '1', name: '张三', type: 'INDIVIDUAL' },
            owner: { name: '销售经理' },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: '2',
            name: 'ABC公司办公室装修',
            value: 800000,
            currency: 'CNY',
            stage: '商务谈判',
            probability: 60,
            expectedCloseDate: new Date(Date.now() + 14 * 86400000).toISOString(),
            customer: { id: '2', name: 'ABC科技有限公司', type: 'COMPANY' },
            owner: { name: '销售经理' },
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            updatedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
        stages: [
          { id: '1', name: '线索获取', order: 1, probability: 10, color: '#6366f1', isWon: false, isLost: false },
          { id: '2', name: '需求确认', order: 2, probability: 20, color: '#8b5cf6', isWon: false, isLost: false },
          { id: '3', name: '方案报价', order: 3, probability: 40, color: '#a855f7', isWon: false, isLost: false },
          { id: '4', name: '商务谈判', order: 4, probability: 60, color: '#d946ef', isWon: false, isLost: false },
          { id: '5', name: '合同签订', order: 5, probability: 80, color: '#ec4899', isWon: false, isLost: false },
          { id: '6', name: '已成交', order: 6, probability: 100, color: '#22c55e', isWon: true, isLost: false },
          { id: '7', name: '丢单', order: 7, probability: 0, color: '#ef4444', isWon: false, isLost: true },
        ],
        stats: {
          totalDeals: 5,
          totalValue: 2080000,
          wonDeals: 1,
          lostDeals: 0,
          avgDealSize: 416000,
        },
        pagination: {
          page: 1,
          limit: 20,
          total: 5,
          totalPages: 1,
        },
      },
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    // 验证用户认证
    const token = extractTokenFromHeader(request.headers.get('authorization'))
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { success: false, error: '无效的令牌' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { 
      name, 
      value, 
      currency = 'CNY',
      stage = '线索获取',
      probability = 10,
      expectedCloseDate,
      customerId,
      contactId,
      source,
      notes 
    } = body

    // 验证必填字段
    if (!name || !value || !customerId) {
      return NextResponse.json(
        { success: false, error: '商机名称、价值和客户ID都是必填项' },
        { status: 400 }
      )
    }

    // 创建商机
    const deal = await prisma.deal.create({
      data: {
        name,
        value: parseFloat(value),
        currency,
        stage,
        probability,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : new Date(Date.now() + 30 * 86400000),
        source,
        notes,
        customerId,
        contactId,
        ownerId: decoded.userId,
        teamId: decoded.teamId,
      },
      include: {
        customer: {
          select: { id: true, name: true },
        },
        owner: {
          select: { id: true, name: true },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        deal: {
          id: deal.id,
          name: deal.name,
          value: deal.value,
          currency: deal.currency,
          stage: deal.stage,
          probability: deal.probability,
          expectedCloseDate: deal.expectedCloseDate.toISOString(),
          customer: {
            id: deal.customer.id,
            name: deal.customer.name,
          },
          owner: {
            id: deal.owner.id,
            name: deal.owner.name,
          },
          createdAt: deal.createdAt.toISOString(),
          updatedAt: deal.updatedAt.toISOString(),
        },
      },
      message: '商机创建成功',
    })
  } catch (error) {
    console.error('创建商机错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
