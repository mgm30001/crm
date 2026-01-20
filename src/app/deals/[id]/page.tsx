'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Edit, 
  Trash2,
  DollarSign,
  Calendar,
  User,
  Building2,
  Phone,
  Mail,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

interface Deal {
  id: string
  title: string
  value: number
  stage: string
  probability: number
  expectedCloseDate: string
  source: string
  description?: string
  decorationType?: string
  budget?: number
  propertyArea?: number
  customer: {
    id: string
    name: string
    phone: string
    email?: string
    type: string
  }
  owner: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

interface Activity {
  id: string
  type: string
  subject: string
  description?: string
  createdAt: string
}

const DEAL_STAGES = [
  { value: 'LEAD', label: '线索获取', probability: 10, color: 'bg-gray-100 text-gray-700' },
  { value: 'QUALIFICATION', label: '需求确认', probability: 25, color: 'bg-primary-100 text-primary-700' },
  { value: 'PROPOSAL', label: '方案报价', probability: 50, color: 'bg-info-100 text-info-700' },
  { value: 'NEGOTIATION', label: '商务谈判', probability: 75, color: 'bg-warning-100 text-warning-700' },
  { value: 'CLOSED_WON', label: '合同签订', probability: 100, color: 'bg-success-100 text-success-700' },
  { value: 'CLOSED_LOST', label: '丢单', probability: 0, color: 'bg-danger-100 text-danger-700' },
]

export default function DealDetailPage() {
  const params = useParams()
  const dealId = params.id as string
  
  const [deal, setDeal] = useState<Deal | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'activities'>('info')

  useEffect(() => {
    fetchDealData()
  }, [dealId])

  const fetchDealData = async () => {
    try {
      setLoading(true)
      
      // 获取商机信息
      const dealResponse = await fetch(`/api/deals/${dealId}`)
      const dealData = await dealResponse.json()
      
      if (dealData.success) {
        setDeal(dealData.data)
      } else {
        // 使用模拟数据
        setDeal({
          id: dealId,
          title: '张三的装修项目',
          value: 200000,
          stage: 'PROPOSAL',
          probability: 50,
          expectedCloseDate: '2024-03-15',
          source: '客户转介绍',
          description: '客户对现代简约风格有较高要求，预算充足。',
          decorationType: 'FULL_RENOVATION',
          budget: 200000,
          propertyArea: 120,
          customer: {
            id: '1',
            name: '张三',
            phone: '13800138001',
            email: 'zhangsan@email.com',
            type: 'INDIVIDUAL',
          },
          owner: { id: '1', name: '销售经理' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      }

      // 获取活动记录
      setActivities([
        { id: '1', type: 'NOTE', subject: '创建商机', description: '通过朋友推荐获取的客户', createdAt: new Date().toISOString() },
        { id: '2', type: 'CALL', subject: '电话沟通', description: '确认了客户需求和预算', createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: '3', type: 'MEETING', subject: '现场量房', description: '完成现场测量，户型良好', createdAt: new Date(Date.now() - 172800000).toISOString() },
      ])
    } catch (error) {
      console.error('获取商机数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCurrentStageIndex = () => {
    return DEAL_STAGES.findIndex(s => s.value === deal?.stage)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN')
  }

  const getWeightedValue = () => {
    if (!deal) return 0
    return deal.value * (deal.probability / 100)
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

  if (!deal) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">商机不存在</p>
          <Link href="/deals" className="btn btn-primary mt-4">
            返回商机列表
          </Link>
        </div>
      </div>
    )
  }

  const currentStageIndex = getCurrentStageIndex()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/deals" className="mr-4 p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">商机详情</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href={`/deals/${dealId}/edit`} className="btn btn-outline flex items-center">
                <Edit className="w-4 h-4 mr-2" />
                编辑
              </Link>
              <button className="btn btn-danger flex items-center">
                <Trash2 className="w-4 h-4 mr-2" />
                删除
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 商机基本信息 */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mr-4">
                  <DollarSign className="w-8 h-8 text-success-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{deal.title}</h2>
                  <div className="flex items-center mt-1 space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      DEAL_STAGES[currentStageIndex]?.color || 'bg-gray-100 text-gray-700'
                    }`}>
                      {DEAL_STAGES[currentStageIndex]?.label || deal.stage}
                    </span>
                    <span className="text-sm text-gray-500">
                      {deal.probability}% 成交概率
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">商机金额</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(deal.value)}</p>
                <p className="text-sm text-gray-500 mt-1">
                  预期: {formatCurrency(getWeightedValue())}
                </p>
              </div>
            </div>
          </div>

          {/* 销售管道进度 */}
          <div className="p-6 bg-gray-50">
            <div className="flex items-center justify-between">
              {DEAL_STAGES.slice(0, -1).map((stage, index) => (
                <div key={stage.value} className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    index <= currentStageIndex
                      ? stage.color
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index < currentStageIndex ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span className={`ml-2 text-sm hidden sm:inline ${
                    index <= currentStageIndex ? 'text-gray-800' : 'text-gray-400'
                  }`}>
                    {stage.label}
                  </span>
                  {index < DEAL_STAGES.length - 2 && (
                    <div className={`w-12 h-0.5 mx-2 ${
                      index < currentStageIndex ? 'bg-success-300' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：详细信息 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 标签页 */}
            <div className="bg-white rounded-lg shadow-sm">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px">
                  <button
                    onClick={() => setActiveTab('info')}
                    className={`px-6 py-4 text-sm font-medium border-b-2 ${
                      activeTab === 'info'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    详细信息
                  </button>
                  <button
                    onClick={() => setActiveTab('activities')}
                    className={`px-6 py-4 text-sm font-medium border-b-2 ${
                      activeTab === 'activities'
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    活动记录
                  </button>
                </nav>
              </div>

              {activeTab === 'info' && (
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">基本信息</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-500">销售阶段</span>
                          <span className="font-medium">{DEAL_STAGES[currentStageIndex]?.label}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">成交概率</span>
                          <span className="font-medium">{deal.probability}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">预计成交日期</span>
                          <span className="font-medium">{formatDate(deal.expectedCloseDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">商机来源</span>
                          <span className="font-medium">{deal.source}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">创建时间</span>
                          <span className="font-medium">{formatDate(deal.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">装修需求</h3>
                      <div className="space-y-3">
                        {deal.decorationType && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">装修类型</span>
                            <span className="font-medium">
                              {{
                                FULL_RENOVATION: '全屋装修',
                                PARTIAL_RENOVATION: '局部装修',
                                SOFT_DECORATION: '软装设计',
                                HARD_DECORATION: '硬装施工',
                                DESIGN_ONLY: '纯设计',
                                COMMERCIAL: '商业装修',
                                OFFICE: '办公室装修',
                                RETAIL: '门店装修',
                                RENOVATION_REPAIR: '翻新维修',
                              }[deal.decorationType] || deal.decorationType}
                            </span>
                          </div>
                        )}
                        {deal.budget && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">装修预算</span>
                            <span className="font-medium">{formatCurrency(deal.budget)}</span>
                          </div>
                        )}
                        {deal.propertyArea && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">房产面积</span>
                            <span className="font-medium">{deal.propertyArea}㎡</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {deal.description && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">商机描述</h3>
                      <p className="text-gray-600">{deal.description}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'activities' && (
                <div className="p-6">
                  {activities.length > 0 ? (
                    <div className="space-y-4">
                      {activities.map((activity) => (
                        <div key={activity.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            activity.type === 'CALL' ? 'bg-primary-100' :
                            activity.type === 'MEETING' ? 'bg-success-100' : 'bg-warning-100'
                          }`}>
                            {activity.type === 'CALL' ? (
                              <Phone className="w-5 h-5 text-primary-600" />
                            ) : activity.type === 'MEETING' ? (
                              <User className="w-5 h-5 text-success-600" />
                            ) : (
                              <Edit className="w-5 h-5 text-warning-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-800">{activity.subject}</p>
                            {activity.description && (
                              <p className="text-sm text-gray-500 mt-1">{activity.description}</p>
                            )}
                            <p className="text-xs text-gray-400 mt-2">
                              {formatDateTime(activity.createdAt)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">暂无活动记录</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：客户信息和统计 */}
          <div className="space-y-6">
            {/* 关联客户 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">关联客户</h3>
              <Link href={`/customers/${deal.customer.id}`} className="block">
                <div className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                    {deal.customer.type === 'COMPANY' ? (
                      <Building2 className="w-6 h-6 text-primary-600" />
                    ) : (
                      <User className="w-6 h-6 text-primary-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{deal.customer.name}</p>
                    <p className="text-sm text-gray-500">{deal.customer.phone}</p>
                  </div>
                </div>
              </Link>
            </div>

            {/* 统计信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">商机统计</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <DollarSign className="w-5 h-5 text-success-600 mr-2" />
                    <span className="text-gray-600">商机金额</span>
                  </div>
                  <span className="font-bold text-gray-800">{formatCurrency(deal.value)}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <TrendingUp className="w-5 h-5 text-primary-600 mr-2" />
                    <span className="text-gray-600">预期价值</span>
                  </div>
                  <span className="font-bold text-primary-600">{formatCurrency(getWeightedValue())}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-warning-600 mr-2" />
                    <span className="text-gray-600">销售周期</span>
                  </div>
                  <span className="font-bold text-gray-800">
                    {Math.ceil((new Date().getTime() - new Date(deal.createdAt).getTime()) / (1000 * 60 * 60 * 24))} 天
                  </span>
                </div>
              </div>
            </div>

            {/* 负责人 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">负责人</h3>
              <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center text-white font-medium mr-3">
                  {deal.owner.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-gray-800">{deal.owner.name}</p>
                  <p className="text-sm text-gray-500">销售经理</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
