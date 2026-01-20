'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { 
  Plus, 
  Search, 
  Filter,
  Calendar,
  User,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  Flag,
  Layout,
  List
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description?: string
  type: string
  priority: string
  status: string
  dueDate?: string
  assignee?: {
    id: string
    name: string
  }
  customer?: {
    id: string
    name: string
  }
  createdAt: string
  updatedAt: string
}

interface TaskResponse {
  success: boolean
  data?: {
    tasks: Task[]
    stats: {
      total: number
      todo: number
      inProgress: number
      done: number
      overdue: number
    }
  }
  error?: string
}

const defaultColumns = [
  { id: 'TODO', name: '待办', color: '#6366f1' },
  { id: 'IN_PROGRESS', name: '进行中', color: '#f59e0b' },
  { id: 'REVIEW', name: '审核中', color: '#8b5cf6' },
  { id: 'DONE', name: '已完成', color: '#22c55e' },
]

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board')
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    inProgress: 0,
    done: 0,
    overdue: 0,
  })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/tasks')
      const data: TaskResponse = await response.json()

      if (data.success && data.data) {
        setTasks(data.data.tasks)
        setStats(data.data.stats)
      }
    } catch (error) {
      console.error('获取任务列表失败:', error)
      // 使用模拟数据
      setTasks([
        {
          id: '1',
          title: '提交张三别墅设计方案',
          description: '完成CAD图纸和效果图',
          type: 'DESIGN_ONLY',
          priority: 'HIGH',
          status: 'IN_PROGRESS',
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
          assignee: { id: '1', name: '设计师小王' },
          customer: { id: '1', name: '张三' },
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          title: '跟进ABC公司报价确认',
          description: '电话确认报价细节',
          type: 'FOLLOW_UP',
          priority: 'MEDIUM',
          status: 'TODO',
          dueDate: new Date(Date.now() + 5 * 86400000).toISOString(),
          assignee: { id: '2', name: '销售经理' },
          customer: { id: '2', name: 'ABC科技有限公司' },
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '3',
          title: '安排李四量房',
          description: '上门量房并记录尺寸',
          type: 'MEETING',
          priority: 'URGENT',
          status: 'TODO',
          dueDate: new Date(Date.now() + 1 * 86400000).toISOString(),
          assignee: { id: '3', name: '设计师小李' },
          customer: { id: '3', name: '李四' },
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          updatedAt: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: '4',
          title: '审核XYZ餐厅施工方案',
          description: '审核施工图纸和材料清单',
          type: 'REVIEW',
          priority: 'HIGH',
          status: 'REVIEW',
          dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
          assignee: { id: '4', name: '项目经理' },
          customer: { id: '4', name: 'XYZ餐饮连锁' },
          createdAt: new Date(Date.now() - 259200000).toISOString(),
          updatedAt: new Date(Date.now() - 259200000).toISOString(),
        },
        {
          id: '5',
          title: '完成王五合同签订',
          description: '合同签署和首付款收取',
          type: 'CONTRACT',
          priority: 'HIGH',
          status: 'DONE',
          dueDate: new Date(Date.now() - 1 * 86400000).toISOString(),
          assignee: { id: '2', name: '销售经理' },
          customer: { id: '5', name: '王五' },
          createdAt: new Date(Date.now() - 345600000).toISOString(),
          updatedAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '6',
          title: '联系赵六确认装修风格',
          description: '了解客户偏好和需求',
          type: 'FOLLOW_UP',
          priority: 'LOW',
          status: 'TODO',
          dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
          assignee: { id: '2', name: '销售经理' },
          customer: { id: '6', name: '赵六' },
          createdAt: new Date(Date.now() - 432000000).toISOString(),
          updatedAt: new Date(Date.now() - 432000000).toISOString(),
        },
      ])
      setStats({
        total: 6,
        todo: 3,
        inProgress: 1,
        done: 1,
        overdue: 1,
      })
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  const getDaysUntilDue = (dateString?: string) => {
    if (!dateString) return null
    const dueDate = new Date(dateString)
    const today = new Date()
    const diffMs = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const isOverdue = (dateString?: string) => {
    const days = getDaysUntilDue(dateString)
    return days !== null && days < 0
  }

  const getPriorityBadge = (priority: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      URGENT: { bg: 'bg-danger-100', text: 'text-danger-700' },
      HIGH: { bg: 'bg-warning-100', text: 'text-warning-700' },
      MEDIUM: { bg: 'bg-info-100', text: 'text-info-700' },
      LOW: { bg: 'bg-gray-100', text: 'text-gray-700' },
    }
    const labels: Record<string, string> = {
      URGENT: '紧急',
      HIGH: '高',
      MEDIUM: '中',
      LOW: '低',
    }
    const style = styles[priority] || styles.LOW
    
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${style.bg} ${style.text}`}>
        <Flag className="w-3 h-3 mr-1" />
        {labels[priority] || priority}
      </span>
    )
  }

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      FOLLOW_UP: '跟进',
      PROPOSAL: '提案',
      DEMO: '演示',
      NEGOTIATION: '谈判',
      ONBOARDING: '对接',
      SUPPORT: '支持',
      OTHER: '其他',
      MEETING: '会议',
      CONTRACT: '合同',
      DESIGN_ONLY: '设计',
    }
    return labels[type] || type
  }

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status)
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      TODO: '#6366f1',
      IN_PROGRESS: '#f59e0b',
      REVIEW: '#8b5cf6',
      DONE: '#22c55e',
    }
    return colors[status] || '#6366f1'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">任务管理</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('board')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'board' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                  }`}
                >
                  <Layout className="w-4 h-4 mr-1" />
                  看板
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-600'
                  }`}
                >
                  <List className="w-4 h-4 mr-1" />
                  列表
                </button>
              </div>
              <Link 
                href="/tasks/new" 
                className="btn btn-primary flex items-center"
              >
                <Plus className="w-4 h-4 mr-2" />
                新建任务
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">总任务</p>
                <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <Flag className="w-5 h-5 text-primary-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">待办</p>
                <p className="text-2xl font-bold text-gray-800">{stats.todo}</p>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">进行中</p>
                <p className="text-2xl font-bold text-warning-600">{stats.inProgress}</p>
              </div>
              <div className="w-10 h-10 bg-warning-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-warning-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">已完成</p>
                <p className="text-2xl font-bold text-success-600">{stats.done}</p>
              </div>
              <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-success-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">已逾期</p>
                <p className="text-2xl font-bold text-danger-600">{stats.overdue}</p>
              </div>
              <div className="w-10 h-10 bg-danger-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-danger-600" />
              </div>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="搜索任务..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
            >
              <option value="">全部优先级</option>
              <option value="URGENT">紧急</option>
              <option value="HIGH">高</option>
              <option value="MEDIUM">中</option>
              <option value="LOW">低</option>
            </select>
          </div>
        </div>

        {/* 看板视图 */}
        {viewMode === 'board' ? (
          <div className="overflow-x-auto pb-4">
            <div className="flex gap-4 min-w-max">
              {defaultColumns.map((column) => {
                const columnTasks = getTasksByStatus(column.id)
                
                return (
                  <div key={column.id} className="w-80 flex-shrink-0">
                    <div 
                      className="bg-gray-100 rounded-lg p-3 mb-3"
                      style={{ borderTop: `3px solid ${column.color}` }}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-800">{column.name}</h3>
                        <span className="text-sm text-gray-500">{columnTasks.length}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      {columnTasks.map((task) => {
                        const overdue = isOverdue(task.dueDate)
                        const daysUntilDue = getDaysUntilDue(task.dueDate)
                        
                        return (
                          <div 
                            key={task.id} 
                            className="bg-white rounded-lg shadow-sm p-4 hover:shadow-md transition-shadow cursor-pointer"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                {getPriorityBadge(task.priority)}
                                <span className="text-xs text-gray-500">{getTypeLabel(task.type)}</span>
                              </div>
                              <button className="p-1 text-gray-400 hover:text-gray-600">
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                            
                            <h4 className="font-medium text-gray-800 mb-2">{task.title}</h4>
                            
                            {task.description && (
                              <p className="text-sm text-gray-500 mb-2 line-clamp-2">{task.description}</p>
                            )}
                            
                            {task.customer && (
                              <div className="flex items-center text-xs text-gray-500 mb-2">
                                <User className="w-3 h-3 mr-1" />
                                {task.customer.name}
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between">
                              {task.dueDate && (
                                <span 
                                  className={`text-xs flex items-center ${
                                    overdue ? 'text-danger-600' : 
                                    daysUntilDue !== null && daysUntilDue <= 2 ? 'text-warning-600' : 'text-gray-500'
                                  }`}
                                >
                                  <Calendar className="w-3 h-3 mr-1" />
                                  {overdue ? '已逾期' : formatDate(task.dueDate)}
                                </span>
                              )}
                              {task.assignee && (
                                <div className="flex items-center">
                                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center text-xs text-primary-600 font-medium">
                                    {task.assignee.name.charAt(0)}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })}
                      
                      {columnTasks.length === 0 && (
                        <div className="bg-white rounded-lg border-2 border-dashed border-gray-200 p-6 text-center">
                          <p className="text-gray-400 text-sm">暂无任务</p>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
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
            ) : tasks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>任务标题</th>
                      <th>类型</th>
                      <th>优先级</th>
                      <th>状态</th>
                      <th>客户</th>
                      <th>截止日期</th>
                      <th>负责人</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => {
                      const overdue = isOverdue(task.dueDate)
                      
                      return (
                        <tr key={task.id}>
                          <td>
                            <p className="font-medium text-gray-800">{task.title}</p>
                            {task.description && (
                              <p className="text-sm text-gray-500 truncate max-w-xs">{task.description}</p>
                            )}
                          </td>
                          <td>
                            <span className="text-sm text-gray-600">{getTypeLabel(task.type)}</span>
                          </td>
                          <td>{getPriorityBadge(task.priority)}</td>
                          <td>
                            <span 
                              className="badge"
                              style={{ 
                                backgroundColor: `${getStatusColor(task.status)}20`,
                                color: getStatusColor(task.status)
                              }}
                            >
                              {task.status === 'TODO' ? '待办' :
                               task.status === 'IN_PROGRESS' ? '进行中' :
                               task.status === 'REVIEW' ? '审核中' : '已完成'}
                            </span>
                          </td>
                          <td className="text-sm text-gray-600">
                            {task.customer?.name || '-'}
                          </td>
                          <td>
                            <span className={`text-sm flex items-center ${overdue ? 'text-danger-600' : ''}`}>
                              <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                              {task.dueDate ? formatDate(task.dueDate) : '-'}
                            </span>
                          </td>
                          <td className="text-sm text-gray-600">
                            {task.assignee?.name || '-'}
                          </td>
                          <td>
                            <div className="flex items-center space-x-2">
                              <Link
                                href={`/tasks/${task.id}`}
                                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                                title="查看详情"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <Link
                                href={`/tasks/${task.id}/edit`}
                                className="p-2 text-gray-500 hover:text-warning-600 hover:bg-gray-100 rounded"
                                title="编辑"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              <button
                                className="p-2 text-gray-500 hover:text-danger-600 hover:bg-gray-100 rounded"
                                title="删除"
                                onClick={() => {
                                  if (confirm('确定要删除此任务吗？')) {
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
                <Flag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 mb-4">暂无任务数据</p>
                <Link href="/tasks/new" className="btn btn-primary">
                  新建任务
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
