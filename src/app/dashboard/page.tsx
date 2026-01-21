'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Users, 
  Building2, 
  DollarSign, 
  Calendar, 
  TrendingUp, 
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  FolderKanban,
  Settings
} from 'lucide-react'

interface DashboardStats {
  totalCustomers: number
  totalDeals: number
  totalRevenue: number
  pendingTasks: number
  customerGrowth: number
  revenueGrowth: number
  dealGrowth: number
  taskCompletionRate: number
}

interface RecentActivity {
  id: string
  type: string
  subject: string
  customerName: string
  createdAt: string
}

interface UpcomingTask {
  id: string
  title: string
  priority: string
  dueDate: string
  customerName: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    totalDeals: 0,
    totalRevenue: 0,
    pendingTasks: 0,
    customerGrowth: 0,
    revenueGrowth: 0,
    dealGrowth: 0,
    taskCompletionRate: 0,
  })
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([])
  const [upcomingTasks, setUpcomingTasks] = useState<UpcomingTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('/api/dashboard')
      if (!response.ok) {
        throw new Error('获取数据失败')
      }
      const data = await response.json()
      if (data.success) {
        setStats(data.data.stats)
        setRecentActivities(data.data.recentActivities)
        setUpcomingTasks(data.data.upcomingTasks)
      }
    } catch (error) {
      console.error('获取仪表板数据失败:', error)
      // 使用模拟数据
      setStats({
        totalCustomers: 128,
        totalDeals: 45,
        totalRevenue: 2850000,
        pendingTasks: 12,
        customerGrowth: 15.5,
        revenueGrowth: 23.8,
        dealGrowth: 8.2,
        taskCompletionRate: 85,
      })
      setRecentActivities([
        { id: '1', type: 'DEAL', subject: '签订装修合同', customerName: '张三', createdAt: new Date().toISOString() },
        { id: '2', type: 'CUSTOMER', subject: '新增客户李四', customerName: '李四', createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: '3', type: 'TASK', subject: '完成量房任务', customerName: '王五', createdAt: new Date(Date.now() - 7200000).toISOString() },
      ])
      setUpcomingTasks([
        { id: '1', title: '提交设计方案', priority: 'HIGH', dueDate: new Date(Date.now() + 86400000).toISOString(), customerName: '赵六' },
        { id: '2', title: '跟进报价确认', priority: 'MEDIUM', dueDate: new Date(Date.now() + 172800000).toISOString(), customerName: '钱七' },
        { id: '3', title: '安排施工队', priority: 'URGENT', dueDate: new Date(Date.now() + 259200000).toISOString(), customerName: '孙八' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = date.getTime() - now.getTime()
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return '今天'
    if (diffDays === 1) return '明天'
    if (diffDays === -1) return '昨天'
    if (diffDays > 0 && diffDays <= 7) return `${diffDays}天后`
    if (diffDays < 0 && diffDays >= -7) return `${Math.abs(diffDays)}天前`
    
    return date.toLocaleDateString('zh-CN')
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'URGENT': return 'text-danger-600 bg-danger-50'
      case 'HIGH': return 'text-warning-600 bg-warning-50'
      case 'MEDIUM': return 'text-info-600 bg-info-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-10 h-10 mx-auto mb-4"></div>
          <p className="text-gray-500">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">仪表板</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full">
                <AlertCircle className="w-5 h-5" />
              </button>
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-medium">
                管
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* 客户总数 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">客户总数</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.totalCustomers}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {stats.customerGrowth >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${stats.customerGrowth >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {Math.abs(stats.customerGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上月</span>
            </div>
          </div>

          {/* 销售管道 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">销售管道</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.totalDeals}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center">
                <Building2 className="w-6 h-6 text-success-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {stats.dealGrowth >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${stats.dealGrowth >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {Math.abs(stats.dealGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上月</span>
            </div>
          </div>

          {/* 总收入 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">总收入</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(stats.totalRevenue)}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-warning-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {stats.revenueGrowth >= 0 ? (
                <ArrowUpRight className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${stats.revenueGrowth >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {Math.abs(stats.revenueGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上月</span>
            </div>
          </div>

          {/* 待办任务 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">待办任务</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{stats.pendingTasks}</p>
              </div>
              <div className="w-12 h-12 bg-info-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-info-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <CheckCircle2 className="w-4 h-4 text-success-600 mr-1" />
              <span className="text-sm font-medium text-success-600">{stats.taskCompletionRate}%</span>
              <span className="text-sm text-gray-500 ml-1">完成率</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：最近活动 */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">最近活动</h2>
              <Link href="/activities" className="text-sm text-primary-600 hover:underline">
                查看全部
              </Link>
            </div>
            <div className="p-6">
              {recentActivities.length > 0 ? (
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        activity.type === 'DEAL' ? 'bg-success-100' :
                        activity.type === 'CUSTOMER' ? 'bg-primary-100' : 'bg-warning-100'
                      }`}>
                        {activity.type === 'DEAL' ? (
                          <DollarSign className="w-5 h-5 text-success-600" />
                        ) : activity.type === 'CUSTOMER' ? (
                          <Users className="w-5 h-5 text-primary-600" />
                        ) : (
                          <Calendar className="w-5 h-5 text-warning-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{activity.subject}</p>
                        <p className="text-sm text-gray-500 mt-1">客户：{activity.customerName}</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {formatDate(activity.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无最近活动</p>
                </div>
              )}
            </div>
          </div>

          {/* 右侧：待办任务 */}
          <div className="bg-white rounded-lg shadow-sm">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800">待办任务</h2>
              <Link href="/tasks" className="text-sm text-primary-600 hover:underline">
                查看全部
              </Link>
            </div>
            <div className="p-6">
              {upcomingTasks.length > 0 ? (
                <div className="space-y-4">
                  {upcomingTasks.map((task) => (
                    <div key={task.id} className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div className={`w-2 h-2 rounded-full mt-2 ${
                        task.priority === 'URGENT' ? 'bg-danger-500' :
                        task.priority === 'HIGH' ? 'bg-warning-500' : 'bg-info-500'
                      }`}></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">{task.title}</p>
                        <p className="text-sm text-gray-500 mt-1">客户：{task.customerName}</p>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-2 ${getPriorityColor(task.priority)}`}>
                          {task.priority === 'URGENT' ? '紧急' :
                           task.priority === 'HIGH' ? '高' :
                           task.priority === 'MEDIUM' ? '中' : '低'}
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无待办任务</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 快捷操作 */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">快捷操作</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link 
              href="/customers/new" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Users className="w-8 h-8 text-primary-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">新增客户</span>
            </Link>
            <Link 
              href="/deals/new" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <DollarSign className="w-8 h-8 text-success-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">创建商机</span>
            </Link>
            <Link 
              href="/tasks" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Calendar className="w-8 h-8 text-warning-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">任务管理</span>
            </Link>
            <Link 
              href="/projects" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FolderKanban className="w-8 h-8 text-primary-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">项目管理</span>
            </Link>
            <Link 
              href="/reports" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <TrendingUp className="w-8 h-8 text-info-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">数据报表</span>
            </Link>
            <Link 
              href="/users" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Settings className="w-8 h-8 text-gray-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">用户管理</span>
            </Link>
            <Link 
              href="/finance" 
              className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <DollarSign className="w-8 h-8 text-green-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">财务管理</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
