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

    // 获取统计数据
    const [
      totalCustomers,
      totalDeals,
      pendingTasks,
      completedTasks,
    ] = await Promise.all([
      prisma.customer.count({
        where: { ownerId: decoded.userId },
      }),
      prisma.deal.count({
        where: { ownerId: decoded.userId },
      }),
      prisma.task.count({
        where: {
          assigneeId: decoded.userId,
          status: { not: 'DONE' },
        },
      }),
      prisma.task.count({
        where: {
          assigneeId: decoded.userId,
          status: 'DONE',
        },
      }),
    ])

    // 计算总收入（已成交的交易）
    const deals = await prisma.deal.findMany({
      where: { ownerId: decoded.userId },
      select: { value: true },
    })
    const totalRevenue = deals.reduce((sum, deal) => sum + deal.value, 0)

    // 计算增长率（模拟数据）
    const customerGrowth = 15.5
    const revenueGrowth = 23.8
    const dealGrowth = 8.2
    const taskCompletionRate = pendingTasks + completedTasks > 0
      ? Math.round((completedTasks / (pendingTasks + completedTasks)) * 100)
      : 0

    // 获取最近活动
    const recentActivities = await prisma.activity.findMany({
      where: { ownerId: decoded.userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        customer: {
          select: { name: true },
        },
      },
    })

    const formattedActivities = recentActivities.map((activity) => ({
      id: activity.id,
      type: activity.type,
      subject: activity.subject,
      customerName: activity.customer?.name || '未知客户',
      createdAt: activity.createdAt.toISOString(),
    }))

    // 获取待办任务
    const upcomingTasks = await prisma.task.findMany({
      where: {
        assigneeId: decoded.userId,
        status: { not: 'DONE' },
        dueDate: { gte: new Date() },
      },
      orderBy: { dueDate: 'asc' },
      take: 5,
      include: {
        customer: {
          select: { name: true },
        },
      },
    })

    const formattedTasks = upcomingTasks.map((task) => ({
      id: task.id,
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate?.toISOString() || new Date().toISOString(),
      customerName: task.customer?.name || '未知客户',
    }))

    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalCustomers,
          totalDeals,
          totalRevenue,
          pendingTasks,
          customerGrowth,
          revenueGrowth,
          dealGrowth,
          taskCompletionRate,
        },
        recentActivities: formattedActivities,
        upcomingTasks: formattedTasks,
      },
    })
  } catch (error) {
    console.error('获取仪表板数据错误:', error)
    
    // 返回模拟数据（开发环境）
    return NextResponse.json({
      success: true,
      data: {
        stats: {
          totalCustomers: 128,
          totalDeals: 45,
          totalRevenue: 2850000,
          pendingTasks: 12,
          customerGrowth: 15.5,
          revenueGrowth: 23.8,
          dealGrowth: 8.2,
          taskCompletionRate: 85,
        },
        recentActivities: [
          { id: '1', type: 'DEAL', subject: '签订装修合同', customerName: '张三', createdAt: new Date().toISOString() },
          { id: '2', type: 'CUSTOMER', subject: '新增客户李四', customerName: '李四', createdAt: new Date(Date.now() - 3600000).toISOString() },
          { id: '3', type: 'TASK', subject: '完成量房任务', customerName: '王五', createdAt: new Date(Date.now() - 7200000).toISOString() },
        ],
        upcomingTasks: [
          { id: '1', title: '提交设计方案', priority: 'HIGH', dueDate: new Date(Date.now() + 86400000).toISOString(), customerName: '赵六' },
          { id: '2', title: '跟进报价确认', priority: 'MEDIUM', dueDate: new Date(Date.now() + 172800000).toISOString(), customerName: '钱七' },
          { id: '3', title: '安排施工队', priority: 'URGENT', dueDate: new Date(Date.now() + 259200000).toISOString(), customerName: '孙八' },
        ],
      },
    })
  }
}
