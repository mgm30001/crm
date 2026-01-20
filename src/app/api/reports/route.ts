import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'

// GET /api/reports - 获取报表数据
export async function GET(request: NextRequest) {
  try {
    // 验证用户认证
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const dateRange = searchParams.get('range') || 'month'

    // 根据日期范围计算时间
    const now = new Date()
    let startDate: Date
    let endDate = now

    switch (dateRange) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    // TODO: 从数据库查询真实数据
    // 目前返回模拟数据
    const reportData = {
      salesOverview: {
        totalRevenue: 2850000,
        revenueGrowth: 23.8,
        totalDeals: 45,
        dealGrowth: 8.2,
        wonDeals: 18,
        lostDeals: 5,
        winRate: 78.3,
      },
      customerStats: {
        totalCustomers: 128,
        customerGrowth: 15.5,
        newCustomers: 12,
        activeCustomers: 89,
      },
      taskStats: {
        totalTasks: 156,
        completedTasks: 132,
        overdueTasks: 8,
        completionRate: 84.6,
      },
      monthlyRevenue: [
        { month: '1月', revenue: 320000, deals: 5 },
        { month: '2月', revenue: 280000, deals: 4 },
        { month: '3月', revenue: 450000, deals: 7 },
        { month: '4月', revenue: 380000, deals: 6 },
        { month: '5月', revenue: 520000, deals: 8 },
        { month: '6月', revenue: 900000, deals: 15 },
      ],
      dealsByStage: [
        { stage: '线索获取', count: 12, value: 480000 },
        { stage: '需求确认', count: 8, value: 320000 },
        { stage: '方案报价', count: 6, value: 450000 },
        { stage: '商务谈判', count: 5, value: 600000 },
        { stage: '合同签订', count: 14, value: 1000000 },
      ],
      topCustomers: [
        { id: '1', name: 'ABC科技有限公司', totalRevenue: 500000, dealCount: 3 },
        { id: '2', name: '张三', totalRevenue: 350000, dealCount: 2 },
        { id: '3', name: '李四', totalRevenue: 280000, dealCount: 2 },
        { id: '4', name: '某连锁餐饮', totalRevenue: 250000, dealCount: 1 },
        { id: '5', name: '王五', totalRevenue: 200000, dealCount: 1 },
      ],
    }

    return NextResponse.json({
      success: true,
      data: reportData,
    })
  } catch (error) {
    console.error('获取报表数据失败:', error)
    return NextResponse.json(
      { success: false, error: '获取报表数据失败' },
      { status: 500 }
    )
  }
}
