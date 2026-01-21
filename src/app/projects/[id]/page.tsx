'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Edit,
  Building2,
  MapPin,
  Ruler,
  Calendar,
  User,
  Phone,
  Mail,
  DollarSign,
  ClipboardList,
  Hammer,
  Ruler as RulerIcon,
  CheckCircle,
  Clock,
  AlertCircle,
} from 'lucide-react'

interface Customer {
  id: string
  name: string
  phone?: string
  email?: string
  type: string
}

interface User {
  id: string
  name: string
  role: string
  email?: string
}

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
  stage: string
  progress: number
  startDate?: string
  expectedEndDate?: string
  notes?: string
  customerId: string
  customer?: Customer
  ownerId: string
  owner?: User
  designerId?: string
  designer?: User
  contractorId?: string
  contractor?: User
  createdAt: string
  updatedAt: string
}

export default function ProjectDetailPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (projectId) {
      fetchProject()
    }
  }, [projectId])

  const fetchProject = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/projects/${projectId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()

      if (data.success && data.data) {
        setProject(data.data)
      } else {
        setError(data.error || '项目不存在')
      }
    } catch (error) {
      console.error('获取项目失败:', error)
      setError('获取项目失败')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const config: Record<string, { style: string; icon: typeof CheckCircle; label: string }> = {
      PLANNING: { style: 'bg-blue-100 text-blue-800', icon: ClipboardList, label: '规划中' },
      IN_PROGRESS: { style: 'bg-yellow-100 text-yellow-800', icon: Clock, label: '进行中' },
      ON_HOLD: { style: 'bg-red-100 text-red-800', icon: AlertCircle, label: '暂停' },
      COMPLETED: { style: 'bg-green-100 text-green-800', icon: CheckCircle, label: '已完成' },
      CANCELLED: { style: 'bg-gray-100 text-gray-800', icon: AlertCircle, label: '已取消' },
    }
    const { style, icon: Icon, label } = config[status] || { style: 'bg-gray-100 text-gray-800', icon: AlertCircle, label: status }
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${style}`}>
        <Icon className="w-4 h-4 mr-1" />
        {label}
      </span>
    )
  }

  const getPhaseBadge = (phase: string) => {
    const config: Record<string, { style: string; icon: typeof RulerIcon | typeof Hammer; label: string }> = {
      DESIGN: { style: 'bg-blue-100 text-blue-800', icon: RulerIcon, label: '设计阶段' },
      CONSTRUCTION: { style: 'bg-orange-100 text-orange-800', icon: Hammer, label: '施工阶段' },
    }
    const { style, icon: Icon, label } = config[phase] || { style: 'bg-gray-100 text-gray-800', icon: RulerIcon, label: phase }
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${style}`}>
        <Icon className="w-4 h-4 mr-1" />
        {label}
      </span>
    )
  }

  const getStageLabel = (phase: string, stage?: string) => {
    if (!stage) return '-'
    
    const designStages: Record<string, string> = {
      MEASUREMENT: '量房',
      SCHEMATIC: '方案',
      CONSTRUCTION_DRAWING: '施工图',
      QUOTATION: '报价',
      CONTRACT: '合同',
    }
    
    const constructionStages: Record<string, string> = {
      DEMOLITION: '拆除',
      WATER_ELECTRIC: '水电',
      TILING: '瓦工',
      CARPENTRY: '木工',
      PAINTING: '油漆',
      INSTALLATION: '安装',
      ACCEPTANCE: '验收',
      COMPLETED: '完工',
    }

    if (phase === 'DESIGN') {
      return designStages[stage] || stage
    } else if (phase === 'CONSTRUCTION') {
      return constructionStages[stage] || stage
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error || '项目不存在'}</div>
          <Link href="/projects" className="btn btn-primary">
            返回项目列表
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
              <Link href="/projects" className="mr-4 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">项目详情</h1>
            </div>
            <Link
              href={`/projects/${project.id}/edit`}
              className="btn btn-primary flex items-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              编辑项目
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 基本信息 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center">
              <div className="w-16 h-16 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                <Building2 className="w-8 h-8 text-primary-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{project.name}</h2>
                <p className="text-gray-500 mt-1">
                  {getDecorationTypeLabel(project.type)} · {getPropertyTypeLabel(project.propertyType)}
                </p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              {getStatusBadge(project.status)}
              {getPhaseBadge(project.phase)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center text-gray-600">
              <MapPin className="w-5 h-5 mr-2 text-gray-400" />
              <span>{project.propertyAddress || '未填写地址'}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Ruler className="w-5 h-5 mr-2 text-gray-400" />
              <span>{project.propertyArea} ㎡</span>
            </div>
            <div className="flex items-center text-gray-600">
              <DollarSign className="w-5 h-5 mr-2 text-gray-400" />
              <span>{formatCurrency(project.budget)}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：项目信息 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 项目进度 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">项目进度</h3>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">整体进度</span>
                  <span className="text-sm font-medium text-gray-800">{project.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-primary-500 h-3 rounded-full transition-all"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">当前阶段</p>
                  <p className="font-semibold text-gray-800">
                    {getStageLabel(project.phase, project.designStage || project.constructionStage)}
                  </p>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-500 mb-1">装修风格</p>
                  <p className="font-semibold text-gray-800">
                    {project.decorationStyle || '-'}
                  </p>
                </div>
              </div>
            </div>

            {/* 时间安排 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">时间安排</h3>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">预计开工日期</p>
                    <p className="font-medium text-gray-800">{formatDate(project.startDate)}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">预计完工日期</p>
                    <p className="font-medium text-gray-800">{formatDate(project.expectedEndDate)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 备注 */}
            {project.notes && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">备注</h3>
                <p className="text-gray-600 whitespace-pre-wrap">{project.notes}</p>
              </div>
            )}
          </div>

          {/* 右侧：关联信息 */}
          <div className="space-y-6">
            {/* 客户信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">客户信息</h3>
              {project.customer ? (
                <div className="space-y-3">
                  <div className="flex items-center">
                    <User className="w-5 h-5 mr-3 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">客户名称</p>
                      <p className="font-medium text-gray-800">{project.customer.name}</p>
                    </div>
                  </div>
                  {project.customer.phone && (
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">联系电话</p>
                        <p className="font-medium text-gray-800">{project.customer.phone}</p>
                      </div>
                    </div>
                  )}
                  {project.customer.email && (
                    <div className="flex items-center">
                      <Mail className="w-5 h-5 mr-3 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">电子邮箱</p>
                        <p className="font-medium text-gray-800">{project.customer.email}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500">客户信息未关联</p>
              )}
            </div>

            {/* 团队成员 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">团队成员</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <User className="w-5 h-5 mr-3 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">项目负责人</p>
                    <p className="font-medium text-gray-800">{project.owner?.name || '-'}</p>
                  </div>
                </div>
                {project.designer && (
                  <div className="flex items-center">
                    <User className="w-5 h-5 mr-3 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">设计师</p>
                      <p className="font-medium text-gray-800">{project.designer.name}</p>
                    </div>
                  </div>
                )}
                {project.contractor && (
                  <div className="flex items-center">
                    <User className="w-5 h-5 mr-3 text-gray-400" />
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">施工负责人</p>
                      <p className="font-medium text-gray-800">{project.contractor.name}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 时间信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">时间信息</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">创建时间</span>
                  <span className="text-gray-800">{formatDate(project.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">更新时间</span>
                  <span className="text-gray-800">{formatDate(project.updatedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
