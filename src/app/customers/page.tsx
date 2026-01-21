'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { 
  Search, 
  Plus, 
  Filter, 
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building2,
  User,
  FolderKanban
} from 'lucide-react'

interface Project {
  id: string
  name: string
  status: string
  stage: string
  progress: number
  startDate: string | null
  expectedEndDate: string | null
}

interface Customer {
  id: string
  name: string
  type: string
  phone?: string
  email?: string
  status: string
  source?: string
  industry?: string
  city?: string
  decorationType?: string
  budget?: number
  budgetRange?: string
  owner: {
    name: string
  }
  projects: Project[]
  createdAt: string
  updatedAt: string
}

interface CustomerResponse {
  success: boolean
  data?: {
    customers: Customer[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
  error?: string
}

interface UserInfo {
  userId: string
  email: string
  name: string
  role: string
  teamId?: string
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [projectStatusFilter, setProjectStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)

  useEffect(() => {
    // 获取当前用户信息
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        // 解析JWT获取用户信息
        const parts = token.split('.')
        if (parts.length === 3) {
          // 处理 base64url 编码
          const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
          const decoded = atob(base64)
          const payload = JSON.parse(decoded)
          setUserInfo({
            userId: payload.userId,
            email: payload.email,
            name: payload.name,
            role: payload.role,
            teamId: payload.teamId,
          })
        }
      } catch (e) {
        console.error('解析用户信息失败:', e)
      }
    }
    fetchCustomers()
  }, [statusFilter, typeFilter, projectStatusFilter, sortBy, sortOrder])

  const fetchCustomers = async () => {
    // 确保 pagination 有值
    const currentPagination = pagination || { page: 1, limit: 10, total: 0, totalPages: 0 }
    
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPagination.page.toString(),
        limit: currentPagination.limit.toString(),
        sortBy,
        sortOrder,
      })
      
      if (statusFilter) params.append('status', statusFilter)
      if (typeFilter) params.append('type', typeFilter)
      if (projectStatusFilter) params.append('projectStatus', projectStatusFilter)
      if (searchTerm) params.append('search', searchTerm)

      // 获取认证令牌
      const token = localStorage.getItem('auth_token')
      
      const response = await fetch(`/api/customers?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      const data: CustomerResponse = await response.json()

      if (data.success && data.data) {
        setCustomers(data.data.customers)
        setPagination({
          page: data.data.page,
          limit: data.data.limit,
          total: data.data.total,
          totalPages: data.data.totalPages,
        })
      }
    } catch (error) {
      console.error('获取客户列表失败:', error)
      // 使用模拟数据
      setCustomers([
        {
          id: '1',
          name: '张三',
          type: 'INDIVIDUAL',
          phone: '13800138001',
          email: 'zhangsan@email.com',
          status: 'QUALIFIED',
          source: '朋友推荐',
          industry: 'IT',
          city: '北京',
          decorationType: 'FULL_RENOVATION',
          budget: 200000,
          budgetRange: 'RANGE_100K_200K',
          owner: { name: '销售经理' },
          projects: [
            { id: 'p1', name: '张三-公寓装修', status: 'IN_PROGRESS', stage: 'CARPENTRY', progress: 60, startDate: '2024-01-01', expectedEndDate: '2024-03-01' },
            { id: 'p2', name: '张三-局部翻新', status: 'PLANNING', stage: 'DESIGN', progress: 20, startDate: null, expectedEndDate: null },
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'ABC科技有限公司',
          type: 'COMPANY',
          phone: '010-12345678',
          email: 'contact@abc.com',
          status: 'PROSPECT',
          source: '官网咨询',
          industry: '科技',
          city: '上海',
          decorationType: 'OFFICE',
          budget: 500000,
          budgetRange: 'RANGE_200K_500K',
          owner: { name: '销售经理' },
          projects: [
            { id: 'p3', name: 'ABC办公室装修', status: 'COMPLETED', stage: 'ACCEPTANCE', progress: 100, startDate: '2023-06-01', expectedEndDate: '2023-09-01' },
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          name: '李四',
          type: 'INDIVIDUAL',
          phone: '13900139002',
          email: 'lisi@email.com',
          status: 'LEAD',
          source: '展会',
          industry: '金融',
          city: '深圳',
          decorationType: 'VILLA',
          budget: 800000,
          budgetRange: 'RANGE_500K_1M',
          owner: { name: '销售经理' },
          projects: [],
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          updatedAt: new Date(Date.now() - 172800000).toISOString(),
        },
      ])
      setPagination({
        page: 1,
        limit: 10,
        total: 3,
        totalPages: 1,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPagination({ ...pagination, page: 1 })
    fetchCustomers()
  }

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('desc')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此客户吗？')) return

    try {
      const token = localStorage.getItem('auth_token')
      console.log('当前用户角色:', userInfo?.role)
      console.log('删除客户ID:', id)
      
      const response = await fetch(`/api/customers/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()
      console.log('删除响应:', data)

      if (data.success) {
        // 从列表中移除已删除的客户
        setCustomers(customers.filter(c => c.id !== id))
        // 更新总数
        setPagination({ ...pagination, total: pagination.total - 1 })
        alert('客户已删除')
      } else {
        alert(data.error || '删除失败')
      }
    } catch (error) {
      console.error('删除客户错误:', error)
      alert('删除失败，请稍后重试')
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

  const getProjectStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PLANNING: 'badge-info',
      IN_PROGRESS: 'badge-warning',
      ON_HOLD: 'badge-danger',
      COMPLETED: 'badge-success',
      CANCELLED: 'badge-gray',
    }
    const labels: Record<string, string> = {
      PLANNING: '规划中',
      IN_PROGRESS: '进行中',
      ON_HOLD: '暂停',
      COMPLETED: '已完成',
      CANCELLED: '已取消',
    }
    return (
      <span className={`badge ${styles[status] || 'badge-gray'}`}>
        {labels[status] || status}
      </span>
    )
  }

  const getProjectStageLabel = (stage: string) => {
    const labels: Record<string, string> = {
      MEASUREMENT: '量房',
      DESIGN: '设计',
      QUOTATION: '报价',
      CONTRACT: '合同',
      DEMOLITION: '拆除',
      WATER_ELECTRIC: '水电',
      TILING: '瓦工',
      CARPENTRY: '木工',
      PAINTING: '油漆',
      INSTALLATION: '安装',
      ACCEPTANCE: '验收',
      COMPLETED: '完成',
    }
    return labels[stage] || stage
  }

  const getTypeBadge = (type: string) => {
    const labels: Record<string, string> = {
      INDIVIDUAL: '个人',
      COMPANY: '企业',
    }
    return (
      <span className="inline-flex items-center">
        {type === 'COMPANY' ? (
          <Building2 className="w-4 h-4 mr-1 text-gray-500" />
        ) : (
          <User className="w-4 h-4 mr-1 text-gray-500" />
        )}
        {labels[type] || type}
      </span>
    )
  }

  const getDecorationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      FULL_RENOVATION: '全屋装修',
      PARTIAL_RENOVATION: '局部装修',
      SOFT_DECORATION: '软装设计',
      HARD_DECORATION: '硬装施工',
      DESIGN_ONLY: '纯设计',
      COMMERCIAL: '商业装修',
      OFFICE: '办公室装修',
      RETAIL: '门店装修',
      RENOVATION_REPAIR: '翻新维修',
    }
    return labels[type] || type
  }

  const formatCurrency = (amount: number) => {
    if (!amount) return '-'
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">客户管理</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/customers/new" 
                className="btn btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增客户
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 搜索和筛选 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="搜索客户名称、邮箱、电话..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-4 flex-wrap">
              <select
                value={projectStatusFilter}
                onChange={(e) => {
                  setProjectStatusFilter(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                title="按项目状态筛选"
              >
                <option value="">全部项目状态</option>
                <option value="PLANNING">规划中</option>
                <option value="IN_PROGRESS">进行中</option>
                <option value="ON_HOLD">暂停</option>
                <option value="COMPLETED">已完成</option>
                <option value="CANCELLED">已取消</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部状态</option>
                <option value="LEAD">潜在客户</option>
                <option value="PROSPECT">意向客户</option>
                <option value="QUALIFIED">已认证</option>
                <option value="CUSTOMER">正式客户</option>
                <option value="INACTIVE">非活跃</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部类型</option>
                <option value="INDIVIDUAL">个人</option>
                <option value="COMPANY">企业</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                title="排序方式"
              >
                <option value="createdAt">创建时间</option>
                <option value="name">客户名称</option>
                <option value="projectCount">项目数量</option>
              </select>

              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="btn btn-outline px-3 py-2"
                title={sortOrder === 'asc' ? '升序' : '降序'}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>

        {/* 客户列表 */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="p-8 text-center">
              <div className="spinner w-10 h-10 mx-auto mb-4"></div>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : customers.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>客户名称</th>
                      <th>类型</th>
                      <th>联系方式</th>
                      <th>装修类型</th>
                      <th>预算</th>
                      <th>项目信息</th>
                      <th>状态</th>
                      <th>负责人</th>
                      <th>创建时间</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td>
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                              {customer.type === 'COMPANY' ? (
                                <Building2 className="w-5 h-5 text-primary-600" />
                              ) : (
                                <User className="w-5 h-5 text-primary-600" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{customer.name}</p>
                              {customer.city && (
                                <p className="text-sm text-gray-500 flex items-center">
                                  <MapPin className="w-3 h-3 mr-1" />
                                  {customer.city}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>{getTypeBadge(customer.type)}</td>
                        <td>
                          <div className="space-y-1">
                            {customer.phone && (
                              <p className="text-sm flex items-center">
                                <Phone className="w-3 h-3 mr-1 text-gray-400" />
                                {customer.phone}
                              </p>
                            )}
                            {customer.email && (
                              <p className="text-sm flex items-center">
                                <Mail className="w-3 h-3 mr-1 text-gray-400" />
                                {customer.email}
                              </p>
                            )}
                          </div>
                        </td>
                        <td>
                          {customer.decorationType ? (
                            <span className="text-sm text-gray-600">
                              {getDecorationTypeLabel(customer.decorationType)}
                            </span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td>
                          {customer.budget ? (
                            <div>
                              <p className="font-medium">{formatCurrency(customer.budget)}</p>
                              {customer.budgetRange && (
                                <p className="text-xs text-gray-500">
                                  {customer.budgetRange.replace('RANGE_', '').replace('_', '-')}
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td>
                          <div className="space-y-1">
                            <div className="flex items-center text-sm">
                              <FolderKanban className="w-4 h-4 mr-1 text-gray-400" />
                              <span className="font-medium">{customer.projects?.length || 0} 个项目</span>
                            </div>
                            {customer.projects && customer.projects.length > 0 && (
                              <div className="text-xs text-gray-500">
                                {customer.projects.slice(0, 2).map((project) => (
                                  <div key={project.id} className="flex items-center mt-1">
                                    <span className="truncate max-w-[120px]">{project.name}</span>
                                    <span className="ml-1">{getProjectStatusBadge(project.status)}</span>
                                  </div>
                                ))}
                                {customer.projects.length > 2 && (
                                  <span className="text-gray-400">...</span>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                        <td>{getStatusBadge(customer.status)}</td>
                        <td className="text-sm text-gray-600">{customer.owner.name}</td>
                        <td className="text-sm text-gray-500">
                          {formatDate(customer.createdAt)}
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <Link
                              href={`/customers/${customer.id}`}
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                              title="查看详情"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/customers/${customer.id}/edit`}
                              className="p-2 text-gray-500 hover:text-warning-600 hover:bg-gray-100 rounded"
                              title="编辑"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            {userInfo?.role === 'ADMIN' && (
                              <button
                                className="p-2 text-gray-500 hover:text-danger-600 hover:bg-gray-100 rounded"
                                title="删除"
                                onClick={() => handleDelete(customer.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              {pagination?.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    显示 {((pagination!.page - 1) * pagination!.limit) + 1} - {Math.min(pagination!.page * pagination!.limit, pagination!.total)} 条，共 {pagination!.total} 条
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPagination({ ...pagination!, page: pagination!.page - 1 })}
                      disabled={pagination!.page === 1}
                      className="btn btn-outline px-3 py-1 disabled:opacity-50"
                    >
                      上一页
                    </button>
                    <span className="text-sm text-gray-600">
                      第 {pagination!.page} / {pagination!.totalPages} 页
                    </span>
                    <button
                      onClick={() => setPagination({ ...pagination!, page: pagination!.page + 1})}
                      disabled={pagination!.page === pagination!.totalPages}
                      className="btn btn-outline px-3 py-1 disabled:opacity-50"
                    >
                      下一页
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-8 text-center">
              <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">暂无客户数据</p>
              <Link href="/customers/new" className="btn btn-primary">
                新增客户
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
