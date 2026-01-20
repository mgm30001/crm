'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { 
  ArrowLeft, 
  Edit, 
  Trash2,
  Calendar,
  User,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  FileText,
  Phone,
  MessageSquare
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description?: string
  type: string
  priority: string
  status: string
  dueDate: string
  completedAt?: string
  customer?: {
    id: string
    name: string
    phone: string
    type: string
  }
  deal?: {
    id: string
    title: string
    value: number
  }
  assignee?: {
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

const TASK_TYPES = [
  { value: 'FOLLOW_UP', label: '客户跟进', icon: '📞' },
  { value: 'PROPOSAL', label: '提交方案', icon: '📋' },
  { value: 'MEETING', label: '会议沟通', icon: '👥' },
  { value: 'CONTRACT', label: '合同签署', icon: '📄' },
  { value: 'DESIGN', label: '设计方案', icon: '🎨' },
  { value: 'SITE_VISIT', label: '现场量房', icon: '🏠' },
  { value: 'CONSTRUCTION', label: '施工跟进', icon: '🔧' },
  { value: 'INSPECTION', label: '验收检查', icon: '✅' },
  { value: 'OTHER', label: '其他任务', icon: '📌' },
]

const PRIORITIES = [
  { value: 'URGENT', label: '紧急', color: 'danger', icon: AlertCircle },
  { value: 'HIGH', label: '高', color: 'warning', icon: AlertTriangle },
  { value: 'MEDIUM', label: '中', color: 'info', icon: Clock },
  { value: 'LOW', label: '低', color: 'gray', icon: CheckCircle2 },
]

const TASK_STATUSES = [
  { value: 'TODO', label: '待办', color: 'bg-gray-100 text-gray-700' },
  { value: 'IN_PROGRESS', label: '进行中', color: 'bg-primary-100 text-primary-700' },
  { value: 'REVIEW', label: '审核中', color: 'bg-warning-100 text-warning-700' },
  { value: 'COMPLETED', label: '已完成', color: 'bg-success-100 text-success-700' },
]

export default function TaskDetailPage() {
  const params = useParams()
  const taskId = params.id as string
  
  const [task, setTask] = useState<Task | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'info' | 'activities'>('info')

  useEffect(() => {
    fetchTaskData()
  }, [taskId])

  const fetchTaskData = async () => {
    try {
      setLoading(true)
      
      // 获取任务信息
      const taskResponse = await fetch(`/api/tasks/${taskId}`)
      const taskData = await taskResponse.json()
      
      if (taskData.success) {
        setTask(taskData.data)
      } else {
        // 使用模拟数据
        setTask({
          id: taskId,
          title: '提交设计方案',
          description: '根据客户需求，完成现代简约风格的设计方案，包括平面布局图、效果图等。',
          type: 'DESIGN',
          priority: 'HIGH',
          status: 'IN_PROGRESS',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
          customer: {
            id: '1',
            name: '张三',
            phone: '13800138001',
            type: 'INDIVIDUAL',
          },
          deal: {
            id: '1',
            title: '张三的装修项目',
            value: 200000,
          },
          assignee: { id: '1', name: '设计师' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        })
      }

      // 获取活动记录
      setActivities([
        { id: '1', type: 'CREATE', subject: '创建任务', description: '任务创建成功', createdAt: new Date().toISOString() },
        { id: '2', type: 'UPDATE', subject: '开始处理', description: '开始进行设计方案制作', createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: '3', type: 'NOTE', subject: '补充需求', description: '客户补充了新的需求点', createdAt: new Date(Date.now() - 172800000).toISOString() },
      ])
    } catch (error) {
      console.error('获取任务数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTaskTypeInfo = (type: string) => {
    return TASK_TYPES.find(t => t.value === type) || { label: type, icon: '📌' }
  }

  const getPriorityInfo = (priority: string) => {
    return PRIORITIES.find(p => p.value === priority) || PRIORITIES[3]
  }

  const getStatusInfo = (status: string) => {
    return TASK_STATUSES.find(s => s.value === status) || TASK_STATUSES[0]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN')
  }

  const getDaysUntilDue = () => {
    if (!task) return 0
    const now = new Date()
    const due = new Date(task.dueDate)
    const diffMs = due.getTime() - now.getTime()
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  }

  const isOverdue = () => {
    if (!task) return false
    return task.status !== 'COMPLETED' && getDaysUntilDue() < 0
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

  if (!task) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">任务不存在</p>
          <Link href="/tasks" className="btn btn-primary mt-4">
            返回任务列表
          </Link>
        </div>
      </div>
    )
  }

  const taskType = getTaskTypeInfo(task.type)
  const priority = getPriorityInfo(task.priority)
  const status = getStatusInfo(task.status)
  const daysUntilDue = getDaysUntilDue()
  const overdue = isOverdue()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/tasks" className="mr-4 p-2 hover:bg-gray-100 rounded-lg">
                <ArrowLeft className="w-5 h-5 text-gray-500" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">任务详情</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href={`/tasks/${taskId}/edit`} className="btn btn-outline flex items-center">
                <Edit className="w-4 h-4 mr-2" />
                编辑
              </Link>
              {task.status !== 'COMPLETED' && (
                <button className="btn btn-success flex items-center">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  完成
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 任务基本信息 */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-warning-100 rounded-full flex items-center justify-center mr-4 text-2xl">
                  {taskType.icon}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-800">{task.title}</h2>
                  <div className="flex items-center mt-2 space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                      {status.label}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      priority.color === 'danger' ? 'bg-danger-100 text-danger-700' :
                      priority.color === 'warning' ? 'bg-warning-100 text-warning-700' :
                      priority.color === 'info' ? 'bg-info-100 text-info-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {priority.label}
                    </span>
                    <span className="text-sm text-gray-500">
                      {taskType.label}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">截止日期</p>
                <p className={`text-lg font-bold ${overdue ? 'text-danger-600' : daysUntilDue <= 2 ? 'text-warning-600' : 'text-gray-800'}`}>
                  {formatDate(task.dueDate)}
                </p>
                {overdue && (
                  <p className="text-sm text-danger-600 mt-1">已逾期 {Math.abs(daysUntilDue)} 天</p>
                )}
                {!overdue && task.status !== 'COMPLETED' && (
                  <p className="text-sm text-gray-500 mt-1">
                    {daysUntilDue === 0 ? '今天截止' : `${daysUntilDue}天后截止`}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 任务状态进度 */}
          <div className="p-6 bg-gray-50">
            <div className="flex items-center justify-between">
              {TASK_STATUSES.map((s, index) => (
                <div key={s.value} className="flex items-center">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    index <= TASK_STATUSES.findIndex(st => st.value === task.status)
                      ? s.color
                      : 'bg-gray-200 text-gray-500'
                  }`}>
                    {index < TASK_STATUSES.findIndex(st => st.value === task.status) ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  <span className={`ml-2 text-sm hidden sm:inline ${
                    index <= TASK_STATUSES.findIndex(st => st.value === task.status) 
                      ? 'text-gray-800' 
                      : 'text-gray-400'
                  }`}>
                    {s.label}
                  </span>
                  {index < TASK_STATUSES.length - 1 && (
                    <div className={`w-16 h-0.5 mx-2 ${
                      index < TASK_STATUSES.findIndex(st => st.value === task.status) 
                        ? 'bg-success-300' 
                        : 'bg-gray-200'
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
                          <span className="text-gray-500">任务类型</span>
                          <span className="font-medium">{taskType.icon} {taskType.label}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">任务优先级</span>
                          <span className="font-medium">{priority.label}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">任务状态</span>
                          <span className={`px-2 py-0.5 rounded text-sm font-medium ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">截止日期</span>
                          <span className="font-medium">{formatDate(task.dueDate)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">创建时间</span>
                          <span className="font-medium">{formatDate(task.createdAt)}</span>
                        </div>
                        {task.completedAt && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">完成时间</span>
                            <span className="font-medium">{formatDate(task.completedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">关联信息</h3>
                      <div className="space-y-3">
                        {task.customer && (
                          <Link href={`/customers/${task.customer.id}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="text-gray-600">关联客户</span>
                            </div>
                            <span className="font-medium">{task.customer.name}</span>
                          </Link>
                        )}
                        {task.deal && (
                          <Link href={`/deals/${task.deal.id}`} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
                            <div className="flex items-center">
                              <Building2 className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="text-gray-600">关联商机</span>
                            </div>
                            <span className="font-medium">{task.deal.title}</span>
                          </Link>
                        )}
                        {task.assignee && (
                          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center">
                              <User className="w-4 h-4 text-gray-400 mr-2" />
                              <span className="text-gray-600">负责人</span>
                            </div>
                            <span className="font-medium">{task.assignee.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {task.description && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">任务描述</h3>
                      <p className="text-gray-600 whitespace-pre-wrap">{task.description}</p>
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
                            activity.type === 'CREATE' ? 'bg-success-100' :
                            activity.type === 'UPDATE' ? 'bg-primary-100' : 'bg-warning-100'
                          }`}>
                            {activity.type === 'CREATE' ? (
                              <CheckCircle2 className="w-5 h-5 text-success-600" />
                            ) : activity.type === 'UPDATE' ? (
                              <Edit className="w-5 h-5 text-primary-600" />
                            ) : (
                              <MessageSquare className="w-5 h-5 text-warning-600" />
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

          {/* 右侧：快捷操作 */}
          <div className="space-y-6">
            {/* 快捷操作 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">快捷操作</h3>
              <div className="space-y-3">
                {task.status !== 'COMPLETED' && (
                  <button className="w-full btn btn-success flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    完成任务
                  </button>
                )}
                {task.customer && (
                  <button className="w-full btn btn-outline flex items-center justify-center">
                    <Phone className="w-4 h-4 mr-2" />
                    联系客户
                  </button>
                )}
                <button className="w-full btn btn-outline flex items-center justify-center">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  添加备注
                </button>
                <Link href={`/tasks/${taskId}/edit`} className="w-full btn btn-outline flex items-center justify-center">
                  <Edit className="w-4 h-4 mr-2" />
                  编辑任务
                </Link>
              </div>
            </div>

            {/* 任务统计 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">任务统计</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-warning-600 mr-2" />
                    <span className="text-gray-600">剩余天数</span>
                  </div>
                  <span className={`font-bold ${overdue ? 'text-danger-600' : daysUntilDue <= 2 ? 'text-warning-600' : 'text-gray-800'}`}>
                    {overdue ? `${Math.abs(daysUntilDue)}天(逾期)` : `${daysUntilDue}天`}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 text-primary-600 mr-2" />
                    <span className="text-gray-600">活动记录</span>
                  </div>
                  <span className="font-bold text-gray-800">{activities.length} 条</span>
                </div>
              </div>
            </div>

            {/* 关联客户 */}
            {task.customer && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">关联客户</h3>
                <Link href={`/customers/${task.customer.id}`} className="block">
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                      <User className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{task.customer.name}</p>
                      <p className="text-sm text-gray-500">{task.customer.phone}</p>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* 关联商机 */}
            {task.deal && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">关联商机</h3>
                <Link href={`/deals/${task.deal.id}`} className="block">
                  <div className="flex items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100">
                    <div className="w-12 h-12 bg-success-100 rounded-full flex items-center justify-center mr-4">
                      <Building2 className="w-6 h-6 text-success-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{task.deal.title}</p>
                      <p className="text-sm text-gray-500">¥{task.deal.value.toLocaleString()}</p>
                    </div>
                  </div>
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
