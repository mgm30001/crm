'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Edit, 
  Trash2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building2,
  User,
  DollarSign,
  FileText,
  Plus
} from 'lucide-react'

interface Customer {
  id: string
  name: string
  type: string
  phone: string
  email?: string
  wechat?: string
  status: string
  source: string
  industry?: string
  city?: string
  address?: string
  decorationType?: string
  budget?: number
  budgetRange?: string
  propertyType?: string
  propertyArea?: number
  expectedStartDate?: string
  description?: string
  owner: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

interface Deal {
  id: string
  title: string
  value: number
  stage: string
  probability: number
  expectedCloseDate: string
  createdAt: string
}

interface Task {
  id: string
  title: string
  type: string
  priority: string
  status: string
  dueDate: string
  createdAt: string
}

export default function CustomerDetailPage() {
  const params = useParams()
  const customerId = params.id as string
  
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [deals, setDeals] = useState<Deal[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'deals' | 'tasks' | 'activities'>('deals')

  useEffect(() => {
    fetchCustomerData()
  }, [customerId])

  const fetchCustomerData = async () => {
    try {
      setLoading(true)
      
      // 获取客户信息
      const customerResponse = await fetch(`/api/customers/${customerId}`)
      const customerData = await customerResponse.json()
      
      if (customerData.success) {
        setCustomer(customerData.data)
      } else {
        // 使用模拟数据
        setCustomer({
          id: customerId,
          name: '张三',
          type: 'INDIVIDUAL',
          phone: '13800138001',
          email: 'zhangsan@email.com',
          wechat: 'zhangsan888',
          status: 'QUALIFIED',
          source: '朋友推荐',
          industry: 'IT',
          city: '北京',
          address: '朝阳区xxx小区1号楼101',
          decorationType: 'FULL_RENOVATION',
          budget: 200000,
          budgetRange: '100K_200K',
          propertyType: 'APARTMENT',
          propertyArea: 120,
          expectedStartDate: '2024-03-01',
          description: '客户对装修风格有较高要求，喜欢现代简约风格。',
          owner: { id: '1', name: '销售经理' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      }

      // 获取相关商机
      const dealsResponse = await fetch(`/api/deals?customerId=${customerId}`)
      const dealsData = await dealsResponse.json()
      if (dealsData.success && dealsData.data) {
        setDeals(dealsData.data.deals)
      } else {
        setDeals([
          { id: '1', title: '张三的装修项目', value: 200000, stage: 'PROPOSAL', probability: 50, expectedCloseDate: '2024-03-15', createdAt: new Date().toISOString() },
        ])
      }

      // 获取相关任务
      const tasksResponse = await fetch(`/api/tasks?customerId=${customerId}`)
      const tasksData = await tasksResponse.json()
      if (tasksData.success && tasksData.data) {
        setTasks(tasksData.data.tasks)
      } else {
        setTasks([
          { id: '1', title: '提交设计方案', type: 'DESIGN', priority: 'HIGH', status: 'IN_PROGRESS', dueDate: new Date(Date.now() + 86400000).toISOString(), createdAt: new Date().toISOString() },
        ])
      }
    } catch (error) {
      console.error('获取客户数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      LEAD: 'badge-info',
      PROSPECT: 'badge-warning',
      QUALIFIED: 'badge-success',
      CUSTOMER: 'badge-gray',
      INACTIVE: 'badge-danger',
    }
    const labels: Record<string, string> = {
      LEAD: '潜在客户',
      PROSPECT: '意向客户',
      QUALIFIED: '已认证',
      CUSTOMER: '正式客户',
      INACTIVE: '非活跃',
    }
    return (
      <span className={`badge ${styles[status] || 'badge-gray'}`}>
        {labels[status] || status}
      </span>
    )
  }

  const getStageColor = (stage: string) => {
    const colors: Record<string, string> = {
      LEAD: 'bg-gray-100 text-gray-700',
      QUALIFICATION: 'bg-primary-100 text-primary-700',
      PROPOSAL: 'bg-info-100 text-info-700',
      NEGOTIATION: 'bg-warning-100 text-warning-700',
      CLOSED_WON: 'bg-success-100 text-success-700',
      CLOSED_LOST: 'bg-danger-100 text-danger-700',
    }
    return colors[stage] || 'bg-gray-100 text-gray-700'
  }

  const getStageLabel = (stage: string) => {
    const labels: Record<string, string> = {
      LEAD: '线索获取',
      QUALIFICATION: '需求确认',
      PROPOSAL: '方案报价',
      NEGOTIATION: '商务谈判',
      CLOSED_WON: '合同签订',
      CLOSED_LOST: '丢单',
    }
    return labels[stage] || stage
  }

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      URGENT: 'text-danger-600 bg-danger-50',
      HIGH: 'text-warning-600 bg-warning-50',
      MEDIUM: 'text-info-600 bg-info-50',
      LOW: 'text-gray-600 bg-gray-50',
    }
    return colors[priority] || 'text-gray-600 bg-gray-50'
  }

  const getTaskTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      FOLLOW_UP: '客户跟进',
      PROPOSAL: '提交方案',
      MEETING: '会议沟通',
      CONTRACT: '合同签署',
      DESIGN: '设计方案',
      SITE_VISIT: '现场量房',
      CONSTRUCTION: '施工跟进',
      INSPECTION: '验收检查',
      OTHER: '其他任务',
    }
    return labels[type] || type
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

  if (!customer) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">客户不存在</p>
          <Link href="/customers" className="btn btn-primary mt-4">
            返回客户列表
          </Link>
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
              <Link href="/customers" className="mr-4 p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">客户详情</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href={`/customers/${customerId}/edit`} className="btn btn-outline flex items-center">
                <Edit className="w-4 h-4 mr-2" />
                编辑
              </Link>
              <Link href={`/deals/new?customerId=${customerId}`} className="btn btn-primary flex items-center">
                <Plus className="w-4 h-4 mr-2" />
                创建商机
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 客户基本信息 */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                  {customer.type === 'COMPANY' ? (
                    <Building2 className="w-8 h-8 text-primary-600" />
                  ) : (
                    <User className="w-8 h-8 text-primary-600" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{customer.name}</h2>
                  <div className="flex items-center mt-1 space-x-3">
                    {getStatusBadge(customer.status)}
                    <span className="text-sm text-gray-500">
                      {customer.type === 'COMPANY' ? '企业客户' : '个人客户'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">负责人</p>
                <p className="font-medium">{customer.owner.name}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 联系方式 */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">联系方式</h3>
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <span>{customer.phone}</span>
                </div>
                {customer.email && (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 text-gray-400 mr-2" />
                    <span>{customer.email}</span>
                  </div>
                )}
                {customer.wechat && (
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-2">微信:</span>
                    <span>{customer.wechat}</span>
                  </div>
                )}
              </div>

              {/* 地址信息 */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">地址信息</h3>
                {customer.city && (
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                    <span>{customer.city}</span>
                  </div>
                )}
                {customer.address && (
                  <p className="text-sm text-gray-600">{customer.address}</p>
                )}
                {customer.industry && (
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-2">行业:</span>
                    <span>{customer.industry}</span>
                  </div>
                )}
              </div>

              {/* 装修需求 */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">装修需求</h3>
                {customer.decorationType && (
                  <div className="flex items-center">
                    <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                    <span>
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
                      }[customer.decorationType] || customer.decorationType}
                    </span>
                  </div>
                )}
                {customer.budget && (
                  <div className="flex items-center">
                    <DollarSign className="w-4 h-4 text-gray-400 mr-2" />
                    <span>{formatCurrency(customer.budget)}</span>
                  </div>
                )}
                {customer.propertyArea && (
                  <div className="flex items-center">
                    <span className="text-gray-400 mr-2">面积:</span>
                    <span>{customer.propertyArea}㎡</span>
                  </div>
                )}
                {customer.expectedStartDate && (
                  <div className="flex items-center">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                    <span>期望开工: {formatDate(customer.expectedStartDate)}</span>
                  </div>
                )}
              </div>
            </div>

            {customer.description && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">备注</h3>
                <p className="text-gray-600">{customer.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* 标签页 */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('deals')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'deals'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                商机 ({deals.length})
              </button>
              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-6 py-4 text-sm font-medium border-b-2 ${
                  activeTab === 'tasks'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                任务 ({tasks.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'deals' && (
              <div>
                {deals.length > 0 ? (
                  <div className="space-y-4">
                    {deals.map(deal => (
                      <div key={deal.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center mr-4">
                            <DollarSign className="w-5 h-5 text-success-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{deal.title}</p>
                            <p className="text-sm text-gray-500">
                              预计成交: {formatDate(deal.expectedCloseDate)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getStageColor(deal.stage)}`}>
                            {getStageLabel(deal.stage)}
                          </span>
                          <span className="font-medium">{formatCurrency(deal.value)}</span>
                          <Link
                            href={`/deals/${deal.id}`}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 mb-4">暂无商机</p>
                    <Link href={`/deals/new?customerId=${customerId}`} className="btn btn-primary">
                      创建商机
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tasks' && (
              <div>
                {tasks.length > 0 ? (
                  <div className="space-y-4">
                    {tasks.map(task => (
                      <div key={task.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-warning-100 rounded-full flex items-center justify-center mr-4">
                            <Calendar className="w-5 h-5 text-warning-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">{task.title}</p>
                            <p className="text-sm text-gray-500">
                              {getTaskTypeLabel(task.type)} · 截止: {formatDate(task.dueDate)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(task.priority)}`}>
                            {task.priority === 'URGENT' ? '紧急' :
                             task.priority === 'HIGH' ? '高' :
                             task.priority === 'MEDIUM' ? '中' : '低'}
                          </span>
                          <Link
                            href={`/tasks/${task.id}`}
                            className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 mb-4">暂无任务</p>
                    <Link href={`/tasks/new?customerId=${customerId}`} className="btn btn-primary">
                      创建任务
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
