'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Search,
  Filter,
  DollarSign,
  Building2,
  User,
  Ruler,
  Calendar,
  Eye,
  Edit,
  FolderKanban,
  TrendingUp,
  PieChart,
} from 'lucide-react'

interface Customer {
  id: string
  name: string
  phone?: string
}

interface User {
  id: string
  name: string
  role: string
}

interface Project {
  id: string
  name: string
  type: string
  propertyType: string
  propertyAddress: string
  propertyArea: number
  budget: number
  designFee?: number | null
  constructionFee?: number | null
  status: string
  phase: string
  progress: number
  startDate?: string
  expectedEndDate?: string
  createdAt: string
  customer?: Customer
  designer?: User
  contractor?: User
  owner?: User
}

interface FinanceResponse {
  success: boolean
  data?: {
    projects: Project[]
    total: number
    page: number
    limit: number
    totalPages: number
    summary: {
      totalBudget: number
      avgBudget: number
      avgProgress: number
    }
  }
  error?: string
}

interface CurrentUser {
  userId: string
  email: string
  name: string
  role: string
}

export default function FinancePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [designers, setDesigners] = useState<User[]>([])
  const [contractors, setContractors] = useState<User[]>([])
  const [selectedDesigner, setSelectedDesigner] = useState('')
  const [selectedContractor, setSelectedContractor] = useState('')
  const [summary, setSummary] = useState({
    totalBudget: 0,
    avgBudget: 0,
    avgProgress: 0,
  })
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)

  useEffect(() => {
    // 获取当前用户信息
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        const parts = token.split('.')
        if (parts.length === 3) {
          const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
          const decoded = atob(base64)
          const payload = JSON.parse(decoded)
          setCurrentUser({
            userId: payload.userId,
            email: payload.email,
            name: payload.name,
            role: payload.role,
          })
        }
      } catch (e) {
        console.error('解析用户信息失败:', e)
      }
    }
    fetchDesigners()
    fetchContractors()
    fetchProjects()
  }, [selectedDesigner, selectedContractor, pagination.page])

  // 检查是否有权限访问财务页面
  const canAccess = currentUser?.role === 'ADMIN' || currentUser?.role === 'ACCOUNTANT'

  const fetchDesigners = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch('/api/users?role=DESIGNER', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success && data.data) {
        setDesigners(data.data.users)
      }
    } catch (error) {
      console.error('获取设计师列表失败:', error)
    }
  }

  const fetchContractors = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch('/api/users?role=CONTRACTOR', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success && data.data) {
        setContractors(data.data.users)
      }
    } catch (error) {
      console.error('获取施工人员列表失败:', error)
    }
  }

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      })

      if (searchTerm) params.append('search', searchTerm)
      if (selectedDesigner) params.append('designerId', selectedDesigner)
      if (selectedContractor) params.append('contractorId', selectedContractor)

      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/finance?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data: FinanceResponse = await response.json()

      if (data.success && data.data) {
        setProjects(data.data.projects)
        setSummary(data.data.summary)
        setPagination({
          page: data.data.page,
          limit: data.data.limit,
          total: data.data.total,
          totalPages: data.data.totalPages,
        })
      }
    } catch (error) {
      console.error('获取财务列表失败:', error)
      // 使用模拟数据
      setProjects([
        {
          id: 'p1',
          name: '张三-公寓装修',
          type: 'FULL_RENOVATION',
          propertyType: 'APARTMENT',
          propertyAddress: '北京市朝阳区xxx小区1号楼101',
          propertyArea: 120,
          budget: 200000,
          status: 'IN_PROGRESS',
          phase: 'CONSTRUCTION',
          progress: 60,
          startDate: '2024-01-01',
          expectedEndDate: '2024-03-01',
          createdAt: new Date().toISOString(),
          customer: { id: '1', name: '张三', phone: '13800138001' },
          designer: { id: 'u2', name: '设计师小王', role: 'DESIGNER' },
          contractor: { id: 'u3', name: '工长老李', role: 'CONTRACTOR' },
          owner: { id: 'u1', name: '销售经理', role: 'SALES' },
        },
        {
          id: 'p2',
          name: 'ABC办公室装修',
          type: 'OFFICE',
          propertyType: 'OFFICE_BUILDING',
          propertyAddress: '上海市浦东新区xxx大厦500室',
          propertyArea: 500,
          budget: 500000,
          status: 'IN_PROGRESS',
          phase: 'DESIGN',
          progress: 40,
          startDate: '2024-02-01',
          expectedEndDate: '2024-05-01',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          customer: { id: '2', name: 'ABC科技有限公司', phone: '010-12345678' },
          designer: { id: 'u2', name: '设计师小王', role: 'DESIGNER' },
          owner: { id: 'u1', name: '销售经理', role: 'SALES' },
        },
        {
          id: 'p3',
          name: '李四-别墅装修',
          type: 'FULL_RENOVATION',
          propertyType: 'VILLA',
          propertyAddress: '深圳市南山区xxx别墅区A-1',
          propertyArea: 350,
          budget: 800000,
          status: 'PLANNING',
          phase: 'DESIGN',
          progress: 10,
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          customer: { id: '3', name: '李四', phone: '13900139002' },
          designer: { id: 'u4', name: '设计师小张', role: 'DESIGNER' },
          owner: { id: 'u1', name: '销售经理', role: 'SALES' },
        },
      ])
      setSummary({
        totalBudget: 1500000,
        avgBudget: 500000,
        avgProgress: 36.7,
      })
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
    fetchProjects()
  }

  const formatCurrency = (amount: number) => {
    if (!amount) return '-'
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  const getStatusBadge = (status: string) => {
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

  const getPhaseBadge = (phase: string) => {
    const styles: Record<string, string> = {
      DESIGN: 'badge-info',
      CONSTRUCTION: 'badge-warning',
    }
    const labels: Record<string, string> = {
      DESIGN: '设计阶段',
      CONSTRUCTION: '施工阶段',
    }
    return (
      <span className={`badge ${styles[phase] || 'badge-gray'}`}>
        {labels[phase] || phase}
      </span>
    )
  }

  // 无权限访问
  if (!canAccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">无权限访问</h2>
          <p className="text-gray-500 mb-4">您没有权限访问财务管理页面</p>
          <p className="text-sm text-gray-400">只有管理员和会计人员可以访问此页面</p>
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
              <h1 className="text-xl font-bold text-gray-800">财务管理</h1>
            </div>
            <div className="flex items-center">
              <span className="text-sm text-gray-500 mr-2">当前用户: {currentUser?.name}</span>
              <span className="badge badge-info">会计</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">总预算金额</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(summary.totalBudget)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">平均预算金额</p>
                <p className="text-2xl font-bold text-gray-800">{formatCurrency(summary.avgBudget)}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <PieChart className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">平均完成进度</p>
                <p className="text-2xl font-bold text-gray-800">{summary.avgProgress.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <form onSubmit={handleSearch} className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="搜索项目名称、地址、客户..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-4 flex-wrap">
              {/* 设计师筛选 */}
              <select
                value={selectedDesigner}
                onChange={(e) => {
                  setSelectedDesigner(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部设计师</option>
                {designers.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>

              {/* 施工人员筛选 */}
              <select
                value={selectedContractor}
                onChange={(e) => {
                  setSelectedContractor(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部施工人员</option>
                {contractors.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>

              {/* 清除筛选 */}
              {(selectedDesigner || selectedContractor || searchTerm) && (
                <button
                  onClick={() => {
                    setSelectedDesigner('')
                    setSelectedContractor('')
                    setSearchTerm('')
                    setPagination({ ...pagination, page: 1 })
                    fetchProjects()
                  }}
                  className="btn btn-outline"
                >
                  清除筛选
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 项目列表 */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="p-8 text-center">
              <div className="spinner w-10 h-10 mx-auto mb-4"></div>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : projects.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>项目名称</th>
                      <th>客户</th>
                      <th>预算金额</th>
                      <th>设计费</th>
                      <th>工程费</th>
                      <th>设计师</th>
                      <th>施工人员</th>
                      <th>进度</th>
                      <th>状态</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((project) => (
                      <tr key={project.id}>
                        <td>
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                              <FolderKanban className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{project.name}</p>
                              <p className="text-sm text-gray-500 flex items-center">
                                <Building2 className="w-3 h-3 mr-1" />
                                {project.propertyAddress.slice(0, 15)}...
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <p className="font-medium">{project.customer?.name || '-'}</p>
                            <p className="text-sm text-gray-500">{project.customer?.phone || '-'}</p>
                          </div>
                        </td>
                        <td>
                          <p className="font-semibold text-green-600">{formatCurrency(project.budget)}</p>
                          <p className="text-xs text-gray-500 flex items-center">
                            <Ruler className="w-3 h-3 mr-1" />
                            {project.propertyArea}㎡
                          </p>
                        </td>
                        <td>
                          <p className="font-semibold text-blue-600">{formatCurrency(project.designFee || 0)}</p>
                        </td>
                        <td>
                          <p className="font-semibold text-purple-600">{formatCurrency(project.constructionFee || 0)}</p>
                        </td>
                        <td>
                          {project.designer ? (
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{project.designer.name}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td>
                          {project.contractor ? (
                            <div className="flex items-center">
                              <User className="w-4 h-4 mr-2 text-gray-400" />
                              <span>{project.contractor.name}</span>
                            </div>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td>
                          <div className="w-20">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span>{project.progress}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-primary-500 h-2 rounded-full transition-all"
                                style={{ width: `${project.progress}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="flex flex-col gap-1">
                            {getStatusBadge(project.status)}
                            {getPhaseBadge(project.phase)}
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center space-x-2">
                            <Link
                              href={`/projects/${project.id}`}
                              className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                              title="查看详情"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/projects/${project.id}/edit`}
                              className="p-2 text-gray-500 hover:text-warning-600 hover:bg-gray-100 rounded"
                              title="编辑"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 分页 */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    显示 {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} 条，共 {pagination.total} 条
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                      disabled={pagination.page === 1}
                      className="btn btn-outline px-3 py-1 disabled:opacity-50"
                    >
                      上一页
                    </button>
                    <span className="text-sm text-gray-600">
                      第 {pagination.page} / {pagination.totalPages} 页
                    </span>
                    <button
                      onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                      disabled={pagination.page === pagination.totalPages}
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
              <FolderKanban className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">暂无项目数据</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
