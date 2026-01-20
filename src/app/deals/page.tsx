'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { 
  Plus, 
  Search, 
  Filter,
  DollarSign,
  Calendar,
  User,
  Building2,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

interface Deal {
  id: string
  name: string
  value: number
  currency: string
  stage: string
  probability: number
  expectedCloseDate: string
  customer: {
    id: string
    name: string
    type: string
  }
  owner: {
    name: string
  }
  createdAt: string
  updatedAt: string
}

interface PipelineStage {
  id: string
  name: string
  order: number
  probability: number
  color: string
  isWon: boolean
  isLost: boolean
}

interface DealResponse {
  success: boolean
  data?: {
    deals: Deal[]
    stages: PipelineStage[]
    stats: {
      totalDeals: number
      totalValue: number
      wonDeals: number
      lostDeals: number
      avgDealSize: number
    }
  }
  error?: string
}

const defaultStages: PipelineStage[] = [
  { id: '1', name: '线索获取', order: 1, probability: 10, color: '#6366f1', isWon: false, isLost: false },
  { id: '2', name: '需求确认', order: 2, probability: 20, color: '#8b5cf6', isWon: false, isLost: false },
  { id: '3', name: '方案报价', order: 3, probability: 40, color: '#a855f7', isWon: false, isLost: false },
  { id: '4', name: '商务谈判', order: 4, probability: 60, color: '#d946ef', isWon: false, isLost: false },
  { id: '5', name: '合同签订', order: 5, probability: 80, color: '#ec4899', isWon: false, isLost: false },
  { id: '6', name: '已成交', order: 6, probability: 100, color: '#22c55e', isWon: true, isLost: false },
  { id: '7', name: '丢单', order: 7, probability: 0, color: '#ef4444', isWon: false, isLost: true },
]

export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [stages, setStages] = useState<PipelineStage[]>(defaultStages)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board')
  const [stats, setStats] = useState({
    totalDeals: 0,
    totalValue: 0,
    wonDeals: 0,
    lostDeals: 0,
    avgDealSize: 0,
  })

  useEffect(() => {
    fetchDeals()
  }, [])

  const fetchDeals = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/deals')
      const data: DealResponse = await response.json()

      if (data.success && data.data) {
        setDeals(data.data.deals)
        if (data.data.stages.length > 0) {
          setStages(data.data.stages)
        }
        setStats(data.data.stats)
      }
    } catch (error) {
      console.error('获取商机列表失败:', error)
      // 使用模拟数据
      setDeals([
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
        {
          id: '3',
          name: '李四公寓翻新',
          value: 150000,
          currency: 'CNY',
          stage: '需求确认',
          probability: 20,
          expectedCloseDate: new Date(Date.now() + 21 * 86400000).toISOString(),
          customer: { id: '3', name: '李四', type: 'INDIVIDUAL' },
          owner: { name: '销售经理' },
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          updatedAt: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: '4',
          name: 'XYZ餐厅装修',
          value: 350000,
          currency: 'CNY',
          stage: '合同签订',
          probability: 80,
          expectedCloseDate: new Date(Date.now() + 3 * 86400000).toISOString(),
          customer: { id: '4', name: 'XYZ餐饮连锁', type: 'COMPANY' },
          owner: { name: '销售经理' },
          createdAt: new Date(Date.now() - 259200000).toISOString(),
          updatedAt: new Date(Date.now() - 259200000).toISOString(),
        },
        {
          id: '5',
          name: '王五新房装修',
          value: 280000,
          currency: 'CNY',
          stage: '线索获取',
          probability: 10,
          expectedCloseDate: new Date(Date.now() + 30 * 86400000).toISOString(),
          customer: { id: '5', name: '王五', type: 'INDIVIDUAL' },
          owner: { name: '销售经理' },
          createdAt: new Date(Date.now() - 345600000).toISOString(),
          updatedAt: new Date(Date.now() - 345600000).toISOString(),
        },
      ])
      setStats({
        totalDeals: 5,
        totalValue: 2080000,
        wonDeals: 1,
        lostDeals: 0,
        avgDealSize: 416000,
      })
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number, currency: string = 'CNY') => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  const getDaysUntilClose = (dateString: string) => {
    const closeDate = new Date(dateString)
    const today = new Date()
    const diffMs = closeDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getDealsByStage = (stageName: string) => {
    return deals.filter(deal => deal.stage === stageName)
  }

  const getTotalValueByStage = (stageName: string) => {
    return getDealsByStage(stageName).reduce((sum, deal) => sum + deal.value, 0)
  }

  const getStageColor = (stage: PipelineStage | undefined, fallback: string = '#6366f1') => {
    return stage?.color || fallback
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">销售管道</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('board')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'board' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                  }`}
                >
                  看板视图
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                  }`}
                >
                  列表视图
                </button>
              </div>
              <Link 
                href="/deals/new" 
                className="btn btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                新建商机
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总商机数</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalDeals}</p>
              </div>
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">管道总价值</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.totalValue)}</p>
              </div>
              <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-success-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">已成交</p>
                <p className="text-2xl font-bold text-success-600">{stats.wonDeals}</p>
              </div>
              <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">平均客单价</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(stats.avgDealSize)}</p>
              </div>
              <div className="w-10 h-10 bg-warning-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-warning-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 搜索 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="搜索商机名称、客户名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* 看板视图 */}
        {viewMode === 'board' ? (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {stages.filter(s => !s.isWon && !s.isLost).map((stage) => {
                const stageDeals = getDealsByStage(stage.name)
                const stageValue = getTotalValueByStage(stage.name)
                
                return (
                  <div key={stage.id} className="w-80 flex-shrink-0">
                    <div 
                      className="bg-gray-100 rounded-lg p-3 mb-3"
                      style={{ borderTop: `3px solid ${getStageColor(stage)}` }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-800">{stage.name}</h3>
                        <span className="text-sm text-gray-500">{stageDeals.length}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        {formatCurrency(stageValue)} · {stage.probability}% 转化率
                      </p>
                    </div>
                    
                    <div className="space-y-3">
                      {stageDeals.map((deal) => {
                        const daysUntilClose = getDaysUntilClose(deal.expectedCloseDate)
                        
                        return (
                          <div 
                            key={deal.id} 
                            className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-gray-800">{deal.name}</h4>
                              <button className="p-1 text-gray-400 hover:text-gray-600">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                            
                            <div className="flex items-center text-sm text-gray-500 mb-2">
                              {deal.customer.type === 'COMPANY' ? (
                                <Building2 className="w-4 h-4 mr-1" />
                              ) : (
                                <User className="w-4 h-4 mr-1" />
                              )}
                              {deal.customer.name}
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-gray-800">
                                {formatCurrency(deal.value)}
                              </span>
                              <span 
                                className={`text-xs flex items-center ${
                                  daysUntilClose < 0 ? 'text-danger-600' :
                                  daysUntilClose <= 7 ? 'text-warning-600' : 'text-gray-500'
                                }`}
                              >
                                <Clock className="w-3 h-3 mr-1" />
                                {daysUntilClose < 0 ? '已逾期' : `${daysUntilClose}天后`}
                              </span>
                            </div>
                            
                            <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                              <span>{deal.owner.name}</span>
                              <span>{deal.probability}%</span>
                            </div>
                          </div>
                        )
                      })}
                      
                      {stageDeals.length === 0 && (
                        <div className="bg-white rounded-lg border-2 border-dashed border-gray-200 p-6 text-center">
                          <p className="text-gray-400 text-sm">暂无商机</p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
              
              {/* 已成交和丢单 */}
              <div className="w-80 flex-shrink-0">
                <div className="bg-success-50 rounded-lg p-3 mb-3 border border-success-200">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-success-800">已成交</h3>
                    <span className="text-sm text-success-600">{stats.wonDeals}</span>
                  </div>
                </div>
              </div>
              
              <div className="w-80 flex-shrink-0">
                <div className="bg-danger-50 rounded-lg p-3 mb-3 border border-danger-200">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-danger-800">丢单</h3>
                    <span className="text-sm text-danger-600">{stats.lostDeals}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 列表视图 */
          <div className="bg-white rounded-lg shadow-sm">
            {loading ? (
              <div className="p-8 text-center">
                <div className="spinner w-10 h-10 mx-auto mb-4"></div>
                <p className="text-gray-500">加载中...</p>
              </div>
            ) : deals.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>商机名称</th>
                      <th>客户</th>
                      <th>价值</th>
                      <th>阶段</th>
                      <th>预计成交日期</th>
                      <th>负责人</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deals.map((deal) => {
                      const daysUntilClose = getDaysUntilClose(deal.expectedCloseDate)
                      
                      return (
                        <tr key={deal.id}>
                          <td>
                            <p className="font-medium text-gray-800">{deal.name}</p>
                            <p className="text-sm text-gray-500">{deal.probability}% 概率</p>
                          </td>
                          <td>
                            <div className="flex items-center">
                              {deal.customer.type === 'COMPANY' ? (
                                <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                              ) : (
                                <User className="w-4 h-4 mr-2 text-gray-400" />
                              )}
                              <span>{deal.customer.name}</span>
                            </div>
                          </td>
                          <td className="font-semibold">{formatCurrency(deal.value)}</td>
                          <td>
                            <span 
                              className="badge"
                              style={{ 
                                backgroundColor: `${getStageColor(stages.find(s => s.name === deal.stage))}20`,
                                color: getStageColor(stages.find(s => s.name === deal.stage))
                              }}
                            >
                              {deal.stage}
                            </span>
                          </td>
                          <td>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                              <span className={daysUntilClose < 0 ? 'text-danger-600' : ''}>
                                {formatDate(deal.expectedCloseDate)}
                              </span>
                            </div>
                          </td>
                          <td className="text-gray-600">{deal.owner.name}</td>
                          <td>
                            <div className="flex items-center space-x-2">
                              <Link
                                href={`/deals/${deal.id}`}
                                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                                title="查看详情"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <Link
                                href={`/deals/${deal.id}/edit`}
                                className="p-2 text-gray-500 hover:text-warning-600 hover:bg-gray-100 rounded"
                                title="编辑"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                className="p-2 text-gray-500 hover:text-danger-600 hover:bg-gray-100 rounded"
                                title="删除"
                                onClick={() => {
                                  if (confirm('确定要删除此商机吗？')) {
                                    // TODO: 实现删除功能
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center">
                <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">暂无商机数据</p>
                <Link href="/deals/new" className="btn btn-primary">
                  新建商机
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
