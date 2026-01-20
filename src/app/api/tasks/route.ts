import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'
import { PAGINATION } from '@/lib/constants'

// 获取任务列表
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
    const priority = searchParams.get('priority')
    const type = searchParams.get('type')
    const assigneeId = searchParams.get('assigneeId')
    const ownerId = searchParams.get('ownerId')
    const customerId = searchParams.get('customerId')
    const dealId = searchParams.get('dealId')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = (searchParams.get('sortOrder') || 'desc') as 'asc' | 'desc'

    // 构建查询条件
    const where: Record<string, unknown> = {}

    // 非管理员只能查看自己团队的任务
    if (payload.role !== 'ADMIN' && payload.role !== 'MANAGER') {
      where.OR = [
        { assigneeId: payload.userId },
        { ownerId: payload.userId },
        { assignee: { teamId: payload.teamId } },
      ]
    }

    if (assigneeId) {
      where.assigneeId = assigneeId
    }

    if (ownerId) {
      where.ownerId = ownerId
    }

    if (customerId) {
      where.customerId = customerId
    }

    if (dealId) {
      where.dealId = dealId
    }

    if (status) {
      where.status = status
    }

    if (priority) {
      where.priority = priority
    }

    if (type) {
      where.type = type
    }

    if (search) {
      where.AND = [
        {
          OR: [
            { title: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ],
        },
      ]
    }

    // 获取任务列表
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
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
          customer: {
            select: {
              id: true,
              name: true,
            },
          },
          deal: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.task.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: {
        tasks,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取任务列表错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 创建任务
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
    if (!body.title) {
      return NextResponse.json(
        { success: false, error: '任务标题为必填项' },
        { status: 400 }
      )
    }

    // 创建任务
    const task = await prisma.task.create({
      data: {
        title: body.title,
        description: body.description,
        type: body.type || 'OTHER',
        priority: body.priority || 'MEDIUM',
        status: body.status || 'TODO',
        assigneeId: body.assigneeId,
        ownerId: payload.userId,
        customerId: body.customerId,
        dealId: body.dealId,
        dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
        reminderAt: body.reminderAt ? new Date(body.reminderAt) : undefined,
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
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
        customer: {
          select: {
            id: true,
            name: true,
          },
        },
        deal: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // 如果指定了负责人，发送通知
    if (body.assigneeId && body.assigneeId !== payload.userId) {
      await prisma.notification.create({
        data: {
          userId: body.assigneeId,
          type: 'TASK_ASSIGNED',
          title: '新任务分配',
          message: `${payload.name}分配了新任务：${body.title}`,
          data: { taskId: task.id },
        },
      })
    }

    return NextResponse.json({
      success: true,
      data: task,
      message: '任务创建成功',
    })
  } catch (error) {
    console.error('创建任务错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
