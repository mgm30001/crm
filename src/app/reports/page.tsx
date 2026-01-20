'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Calendar,
  Building2,
  CheckCircle2,
  Clock,
  BarChart3,
  PieChart,
  Activity
} from 'lucide-react'

interface ReportData {
  salesOverview: {
    totalRevenue: number
    revenueGrowth: number
    totalDeals: number
    dealGrowth: number
    wonDeals: number
    lostDeals: number
    winRate: number
  }
  customerStats: {
    totalCustomers: number
    customerGrowth: number
    newCustomers: number
    activeCustomers: number
  }
  taskStats: {
    totalTasks: number
    completedTasks: number
    overdueTasks: number
    completionRate: number
  }
  monthlyRevenue: Array<{
    month: string
    revenue: number
    deals: number
  }>
  dealsByStage: Array<{
    stage: string
    count: number
    value: number
  }>
  topCustomers: Array<{
    id: string
    name: string
    totalRevenue: number
    dealCount: number
  }>
}

export default function ReportsPage() {
  const [loading, setLoading] = useState(true)
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [dateRange, setDateRange] = useState('month')

  useEffect(() => {
    fetchReportData()
  }, [dateRange])

  const fetchReportData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/reports?range=${dateRange}`)
      const data = await response.json()
      
      if (data.success) {
        setReportData(data.data)
      } else {
        // 使用模拟数据
        setReportData({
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
        })
      }
    } catch (error) {
      console.error('获取报表数据失败:', error)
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

  const getMaxRevenue = () => {
    if (!reportData) return 1
    return Math.max(...reportData.monthlyRevenue.map(m => m.revenue))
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

  if (!reportData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">暂无报表数据</p>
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
              <Link href="/" className="mr-4 p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">数据报表</h1>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="week">本周</option>
                <option value="month">本月</option>
                <option value="quarter">本季度</option>
                <option value="year">本年</option>
              </select>
              <button className="btn btn-outline flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                自定义
              </button>
              <button className="btn btn-primary flex items-center">
                <BarChart3 className="w-4 h-4 mr-2" />
                导出报表
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 销售概览 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* 总收入 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">总收入</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {formatCurrency(reportData.salesOverview.totalRevenue)}
                </p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-success-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {reportData.salesOverview.revenueGrowth >= 0 ? (
                <TrendingUp className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                reportData.salesOverview.revenueGrowth >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {Math.abs(reportData.salesOverview.revenueGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上期</span>
            </div>
          </div>

          {/* 商机总数 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">商机总数</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {reportData.salesOverview.totalDeals}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {reportData.salesOverview.dealGrowth >= 0 ? (
                <TrendingUp className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                reportData.salesOverview.dealGrowth >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {Math.abs(reportData.salesOverview.dealGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上期</span>
            </div>
          </div>

          {/* 成交率 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">成交率</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {reportData.salesOverview.winRate}%
                </p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-warning-600" />
              </div>
            </div>
            <div className="mt-4">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-warning-500 h-2 rounded-full" 
                  style={{ width: `${reportData.salesOverview.winRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* 客户总数 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">客户总数</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">
                  {reportData.customerStats.totalCustomers}
                </p>
              </div>
              <div className="w-12 h-12 bg-info-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-info-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center">
              {reportData.customerStats.customerGrowth >= 0 ? (
                <TrendingUp className="w-4 h-4 text-success-600 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-danger-600 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                reportData.customerStats.customerGrowth >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {Math.abs(reportData.customerStats.customerGrowth)}%
              </span>
              <span className="text-sm text-gray-500 ml-1">较上期</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* 收入趋势图 */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">收入趋势</h2>
            <div className="h-64 flex items-end space-x-4">
              {reportData.monthlyRevenue.map((month, index) => (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-primary-500 rounded-t transition-all duration-300 hover:bg-primary-600"
                    style={{ 
                      height: `${(month.revenue / getMaxRevenue()) * 200}px`,
                      minHeight: '20px'
                    }}
                    title={`${month.month}: ${formatCurrency(month.revenue)}`}
                  />
                  <span className="text-xs text-gray-500 mt-2">{month.month}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-primary-500 rounded mr-2" />
                <span className="text-gray-600">收入金额</span>
              </div>
            </div>
          </div>

          {/* 商机阶段分布 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">商机阶段分布</h2>
            <div className="space-y-4">
              {reportData.dealsByStage.map((stage, index) => {
                const total = reportData.dealsByStage.reduce((sum, s) => sum + s.count, 0)
                const percentage = total > 0 ? (stage.count / total) * 100 : 0
                const colors = ['bg-gray-400', 'bg-primary-400', 'bg-info-400', 'bg-warning-400', 'bg-success-400']
                
                return (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">{stage.stage}</span>
                      <span className="text-sm font-medium text-gray-800">{stage.count}个</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`${colors[index]} h-2 rounded-full transition-all duration-300`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* 任务统计 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">任务完成情况</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-3xl font-bold text-gray-800">{reportData.taskStats.totalTasks}</p>
                <p className="text-sm text-gray-500">任务总数</p>
              </div>
              <div className="text-center p-4 bg-success-50 rounded-lg">
                <p className="text-3xl font-bold text-success-600">{reportData.taskStats.completionRate}%</p>
                <p className="text-sm text-gray-500">完成率</p>
              </div>
              <div className="text-center p-4 bg-primary-50 rounded-lg">
                <p className="text-3xl font-bold text-primary-600">{reportData.taskStats.completedTasks}</p>
                <p className="text-sm text-gray-500">已完成</p>
              </div>
              <div className="text-center p-4 bg-danger-50 rounded-lg">
                <p className="text-3xl font-bold text-danger-600">{reportData.taskStats.overdueTasks}</p>
                <p className="text-sm text-gray-500">已逾期</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">完成进度</span>
                <span className="text-sm font-medium text-gray-800">
                  {reportData.taskStats.completedTasks}/{reportData.taskStats.totalTasks}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-success-500 h-3 rounded-full"
                  style={{ width: `${reportData.taskStats.completionRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* 客户统计 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">客户统计</h2>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <p className="text-3xl font-bold text-gray-800">{reportData.customerStats.totalCustomers}</p>
                <p className="text-sm text-gray-500">客户总数</p>
              </div>
              <div className="text-center p-4 bg-primary-50 rounded-lg">
                <p className="text-3xl font-bold text-primary-600">{reportData.customerStats.activeCustomers}</p>
                <p className="text-sm text-gray-500">活跃客户</p>
              </div>
              <div className="text-center p-4 bg-success-50 rounded-lg">
                <p className="text-3xl font-bold text-success-600">+{reportData.customerStats.newCustomers}</p>
                <p className="text-sm text-gray-500">新增客户</p>
              </div>
              <div className="text-center p-4 bg-info-50 rounded-lg">
                <p className="text-3xl font-bold text-info-600">
                  {Math.round((reportData.customerStats.activeCustomers / reportData.customerStats.totalCustomers) * 100)}%
                </p>
                <p className="text-sm text-gray-500">活跃率</p>
              </div>
            </div>
          </div>
        </div>

        {/* 客户贡献排行 */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">客户贡献排行</h2>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>客户名称</th>
                  <th>成交商机数</th>
                  <th>累计贡献</th>
                  <th>占比</th>
                </tr>
              </thead>
              <tbody>
                {reportData.topCustomers.map((customer, index) => {
                  const totalRevenue = reportData.salesOverview.totalRevenue
                  const percentage = totalRevenue > 0 ? (customer.totalRevenue / totalRevenue) * 100 : 0
                  
                  return (
                    <tr key={customer.id}>
                      <td>
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                          index === 0 ? 'bg-warning-100 text-warning-700' :
                          index === 1 ? 'bg-gray-100 text-gray-700' :
                          index === 2 ? 'bg-orange-100 text-orange-700' :
                          'bg-gray-50 text-gray-500'
                        }`}>
                          {index + 1}
                        </span>
                      </td>
                      <td>
                        <Link href={`/customers/${customer.id}`} className="font-medium text-gray-800 hover:text-primary-600">
                          {customer.name}
                        </Link>
                      </td>
                      <td>{customer.dealCount} 个</td>
                      <td className="font-medium text-gray-800">{formatCurrency(customer.totalRevenue)}</td>
                      <td>
                        <div className="flex items-center">
                          <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-primary-500 h-2 rounded-full"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-500">{percentage.toFixed(1)}%</span>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}
