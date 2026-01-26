'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { 
  Search, 
  Plus, 
  Filter, 
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Building2,
  User,
  FolderKanban,
  Ruler,
  Hammer,
  ClipboardList
} from 'lucide-react'

interface Project {
  id: string
  name: string
  type: string
  propertyType: string
  propertyAddress: string
  propertyArea: number
  decorationStyle?: string
  budget: number
  budgetRange?: string
  status: string
  phase: string
  designStage?: string
  constructionStage?: string
  progress: number
  startDate?: string
  expectedEndDate?: string
  customer: {
    id: string
    name: string
    phone?: string
    email?: string
  }
  owner: {
    id: string
    name: string
  }
  designer?: {
    id: string
    name: string
  }
  contractor?: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

interface ProjectResponse {
  success: boolean
  data?: {
    projects: Project[]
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

// 设计阶段标签
const designStageLabels: Record<string, string> = {
  MEASUREMENT: '量房',
  SCHEMATIC: '方案',
  CONSTRUCTION_DRAWING: '施工图',
  QUOTATION: '报价',
  CONTRACT: '合同',
}

// 施工阶段标签
const constructionStageLabels: Record<string, string> = {
  DEMOLITION: '拆除',
  WATER_ELECTRIC: '水电',
  TILING: '瓦工',
  CARPENTRY: '木工',
  PAINTING: '油漆',
  INSTALLATION: '安装',
  ACCEPTANCE: '验收',
  COMPLETED: '完工',
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [phaseFilter, setPhaseFilter] = useState('')
  const [designStageFilter, setDesignStageFilter] = useState('')
  const [constructionStageFilter, setConstructionStageFilter] = useState('')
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
        const parts = token.split('.')
        if (parts.length === 3) {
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
    fetchProjects()
  }, [statusFilter, phaseFilter, designStageFilter, constructionStageFilter, sortBy, sortOrder])

  const fetchProjects = async () => {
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
      if (phaseFilter) params.append('phase', phaseFilter)
      if (designStageFilter) params.append('designStage', designStageFilter)
      if (constructionStageFilter) params.append('constructionStage', constructionStageFilter)
      if (searchTerm) params.append('search', searchTerm)

      const token = localStorage.getItem('auth_token')
      
      const response = await fetch(`/api/projects?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      const data: ProjectResponse = await response.json()

      if (data.success && data.data) {
        setProjects(data.data.projects)
        setPagination({
          page: data.data.page,
          limit: data.data.limit,
          total: data.data.total,
          totalPages: data.data.totalPages,
        })
      }
    } catch (error) {
      console.error('获取项目列表失败:', error)
      // 使用模拟数据
      setProjects([
        {
          id: 'p1',
          name: '张三-公寓装修',
          type: 'FULL_RENOVATION',
          propertyType: 'APARTMENT',
          propertyAddress: '北京市朝阳区xxx小区1号楼101',
          propertyArea: 120,
          decorationStyle: '现代简约',
          budget: 200000,
          budgetRange: 'RANGE_100K_200K',
          status: 'IN_PROGRESS',
          phase: 'CONSTRUCTION',
          constructionStage: 'CARPENTRY',
          progress: 60,
          startDate: '2024-01-01',
          expectedEndDate: '2024-03-01',
          customer: { id: '1', name: '张三', phone: '13800138001', email: 'zhangsan@email.com' },
          owner: { id: 'u1', name: '销售经理' },
          designer: { id: 'u2', name: '设计师小王' },
          contractor: { id: 'u3', name: '工长老李' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p2',
          name: 'ABC办公室装修',
          type: 'OFFICE',
          propertyType: 'OFFICE_BUILDING',
          propertyAddress: '上海市浦东新区xxx大厦500室',
          propertyArea: 500,
          decorationStyle: '工业风',
          budget: 500000,
          budgetRange: 'RANGE_200K_500K',
          status: 'IN_PROGRESS',
          phase: 'DESIGN',
          designStage: 'CONSTRUCTION_DRAWING',
          progress: 40,
          startDate: '2024-02-01',
          expectedEndDate: '2024-05-01',
          customer: { id: '2', name: 'ABC科技有限公司', phone: '010-12345678', email: 'contact@abc.com' },
          owner: { id: 'u1', name: '销售经理' },
          designer: { id: 'u2', name: '设计师小王' },
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 'p3',
          name: '李四-别墅装修',
          type: 'FULL_RENOVATION',
          propertyType: 'VILLA',
          propertyAddress: '深圳市南山区xxx别墅区A-1',
          propertyArea: 350,
          decorationStyle: '新中式',
          budget: 800000,
          budgetRange: 'RANGE_500K_1M',
          status: 'PLANNING',
          phase: 'DESIGN',
          designStage: 'SCHEMATIC',
          progress: 10,
          customer: { id: '3', name: '李四', phone: '13900139002', email: 'lisi@email.com' },
          owner: { id: 'u1', name: '销售经理' },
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
    fetchProjects()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此项目吗？')) return

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        setProjects(projects.filter(p => p.id !== id))
        setPagination({ ...pagination, total: pagination.total - 1 })
        alert('项目已删除')
      } else {
        alert(data.error || '删除失败')
      }
    } catch (error) {
      console.error('删除项目错误:', error)
      alert('删除失败，请稍后重试')
    }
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

  const getStageLabel = (phase: string, stage?: string) => {
    if (!stage) return '-'
    
    if (phase === 'DESIGN') {
      return designStageLabels[stage] || stage
    } else if (phase === 'CONSTRUCTION') {
      return constructionStageLabels[stage] || stage
    }
    return stage
  }

  const getPropertyTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      APARTMENT: '公寓',
      VILLA: '别墅',
      TOWNHOUSE: '联排别墅',
      OFFICE_BUILDING: '写字楼',
      SHOP: '商铺',
      RESTAURANT: '餐厅',
      HOTEL: '酒店',
      OTHER: '其他',
    }
    return labels[type] || type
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

  const formatDate = (dateString?: string) => {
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
              <h1 className="text-xl font-bold text-gray-800">项目管理</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/projects/new" 
                className="btn btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                新增项目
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
                  placeholder="搜索项目名称、地址、客户..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-4 flex-wrap">
              {/* 主阶段筛选 */}
              <select
                value={phaseFilter}
                onChange={(e) => {
                  setPhaseFilter(e.target.value)
                  setDesignStageFilter('')
                  setConstructionStageFilter('')
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                title="按主阶段筛选"
              >
                <option value="">全部阶段</option>
                <option value="DESIGN">设计阶段</option>
                <option value="CONSTRUCTION">施工阶段</option>
              </select>

              {/* 设计阶段子筛选 */}
              {phaseFilter === 'DESIGN' && (
                <select
                  value={designStageFilter}
                  onChange={(e) => {
                    setDesignStageFilter(e.target.value)
                    setPagination({ ...pagination, page: 1 })
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                  title="按设计阶段筛选"
                >
                  <option value="">全部设计阶段</option>
                  <option value="MEASUREMENT">量房</option>
                  <option value="SCHEMATIC">方案</option>
                  <option value="CONSTRUCTION_DRAWING">施工图</option>
                  <option value="QUOTATION">报价</option>
                  <option value="CONTRACT">合同</option>
                </select>
              )}

              {/* 施工阶段子筛选 */}
              {phaseFilter === 'CONSTRUCTION' && (
                <select
                  value={constructionStageFilter}
                  onChange={(e) => {
                    setConstructionStageFilter(e.target.value)
                    setPagination({ ...pagination, page: 1 })
                  }}
                  className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
                  title="按施工阶段筛选"
                >
                  <option value="">全部施工阶段</option>
                  <option value="DEMOLITION">拆除</option>
                  <option value="WATER_ELECTRIC">水电</option>
                  <option value="TILING">瓦工</option>
                  <option value="CARPENTRY">木工</option>
                  <option value="PAINTING">油漆</option>
                  <option value="INSTALLATION">安装</option>
                  <option value="ACCEPTANCE">验收</option>
                  <option value="COMPLETED">完工</option>
                </select>
              )}

              {/* 状态筛选 */}
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部状态</option>
                <option value="PLANNING">规划中</option>
                <option value="IN_PROGRESS">进行中</option>
                <option value="ON_HOLD">暂停</option>
                <option value="COMPLETED">已完成</option>
                <option value="CANCELLED">已取消</option>
              </select>

              {/* 排序 */}
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="createdAt">创建时间</option>
                <option value="name">项目名称</option>
                <option value="progress">进度</option>
                <option value="designer">设计师</option>
                <option value="contractor">施工负责人</option>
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
                      <th>装修类型</th>
                      <th>主阶段</th>
                      <th>当前阶段</th>
                      <th>进度</th>
                      <th>预算</th>
                      <th>状态</th>
                      <th>设计师</th>
                      <th>施工负责人</th>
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
                                <MapPin className="w-3 h-3 mr-1" />
                                {project.propertyAddress.slice(0, 20)}...
                              </p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div>
                            <p className="font-medium">{project.customer.name}</p>
                            <p className="text-sm text-gray-500">{project.customer.phone || '-'}</p>
                          </div>
                        </td>
                        <td>
                          <span className="text-sm text-gray-600">
                            {getDecorationTypeLabel(project.type)}
                          </span>
                          <span className="text-xs text-gray-400 block">
                            {getPropertyTypeLabel(project.propertyType)} · {project.propertyArea}㎡
                          </span>
                        </td>
                        <td>
                          {getPhaseBadge(project.phase)}
                        </td>
                        <td>
                          <span className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-sm">
                            {project.phase === 'DESIGN' ? (
                              <Ruler className="w-3 h-3 mr-1 text-blue-500" />
                            ) : (
                              <Hammer className="w-3 h-3 mr-1 text-orange-500" />
                            )}
                            {getStageLabel(project.phase, project.designStage || project.constructionStage)}
                          </span>
                        </td>
                        <td>
                          <div className="w-24">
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
                          <div>
                            <p className="font-medium">{formatCurrency(project.budget)}</p>
                            {project.budgetRange && (
                              <p className="text-xs text-gray-500">
                                {project.budgetRange.replace('RANGE_', '').replace('_', '-')}
                              </p>
                            )}
                          </div>
                        </td>
                        <td>{getStatusBadge(project.status)}</td>
                        <td className="text-sm text-gray-600">
                          {project.designer?.name || '-'}
                        </td>
                        <td className="text-sm text-gray-600">
                          {project.contractor?.name || '-'}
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
                            {userInfo?.role === 'ADMIN' && (
                              <button
                                className="p-2 text-gray-500 hover:text-danger-600 hover:bg-gray-100 rounded"
                                title="删除"
                                onClick={() => handleDelete(project.id)}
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
              <FolderKanban className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-4">暂无项目数据</p>
              <Link href="/projects/new" className="btn btn-primary">
                新增项目
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
