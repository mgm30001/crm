'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Save, 
  Calendar,
  User,
  Building2,
  FileText,
  Clock,
  Tag
} from 'lucide-react'

interface TaskFormData {
  title: string
  description?: string
  type: string
  priority: string
  status: string
  dueDate: string
  customerId?: string
  dealId?: string
  assigneeId?: string
}

interface Customer {
  id: string
  name: string
  phone: string
}

interface Deal {
  id: string
  title: string
  value: number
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
  { value: 'URGENT', label: '紧急', color: 'danger' },
  { value: 'HIGH', label: '高', color: 'warning' },
  { value: 'MEDIUM', label: '中', color: 'info' },
  { value: 'LOW', label: '低', color: 'gray' },
]

const TASK_STATUSES = [
  { value: 'TODO', label: '待办' },
  { value: 'IN_PROGRESS', label: '进行中' },
  { value: 'REVIEW', label: '审核中' },
  { value: 'COMPLETED', label: '已完成' },
]

export default function NewTaskPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [deals, setDeals] = useState<Deal[]>([])
  const [customerSearch, setCustomerSearch] = useState('')
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)
  const [showDealDropdown, setShowDealDropdown] = useState(false)
  
  const [formData, setFormData] = useState<TaskFormData>({
    title: '',
    type: 'FOLLOW_UP',
    priority: 'MEDIUM',
    status: 'TODO',
    dueDate: '',
  })

  // 搜索客户
  useEffect(() => {
    const searchCustomers = async () => {
      if (customerSearch.length < 2) {
        setCustomers([])
        return
      }
      
      try {
        const response = await fetch(`/api/customers?search=${customerSearch}&limit=10`)
        const data = await response.json()
        if (data.success && data.data) {
          setCustomers(data.data.customers)
          setShowCustomerDropdown(true)
        }
      } catch (err) {
        console.error('搜索客户失败:', err)
        // 使用模拟数据
        setCustomers([
          { id: '1', name: '张三', phone: '13800138001' },
          { id: '2', name: 'ABC科技有限公司', phone: '010-12345678' },
        ])
        setShowCustomerDropdown(true)
      }
    }

    const debounce = setTimeout(searchCustomers, 300)
    return () => clearTimeout(debounce)
  }, [customerSearch])

  // 当选择客户时，加载相关商机
  useEffect(() => {
    const fetchDeals = async () => {
      if (!formData.customerId) {
        setDeals([])
        return
      }
      
      try {
        const response = await fetch(`/api/deals?customerId=${formData.customerId}`)
        const data = await response.json()
        if (data.success && data.data) {
          setDeals(data.data.deals)
        }
      } catch (err) {
        console.error('获取商机失败:', err)
        // 使用模拟数据
        setDeals([
          { id: '1', title: '张三的装修项目', value: 200000 },
          { id: '2', title: 'ABC公司办公室装修', value: 500000 },
        ])
      }
    }

    fetchDeals()
  }, [formData.customerId])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const selectCustomer = (customer: Customer) => {
    setFormData(prev => ({
      ...prev,
      customerId: customer.id,
      dealId: '', // 重置商机选择
    }))
    setCustomerSearch(customer.name)
    setShowCustomerDropdown(false)
  }

  const selectDeal = (deal: Deal) => {
    setFormData(prev => ({
      ...prev,
      dealId: deal.id,
    }))
    // 自动填充任务标题
    if (!formData.title) {
      setFormData(prev => ({
        ...prev,
        title: `${deal.title} - 跟进任务`,
      }))
    }
    setShowDealDropdown(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/tasks')
      } else {
        setError(data.error || '创建任务失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
      console.error('创建任务失败:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    const config = PRIORITIES.find(p => p.value === priority)
    switch (config?.color) {
      case 'danger': return 'bg-danger-100 text-danger-700 border-danger-200'
      case 'warning': return 'bg-warning-100 text-warning-700 border-warning-200'
      case 'info': return 'bg-info-100 text-info-700 border-info-200'
      default: return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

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
              <h1 className="text-xl font-bold text-gray-800">创建任务</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/tasks" className="btn btn-outline">
                取消
              </Link>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn btn-primary flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {submitting ? '保存中...' : '保存'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 rounded-lg">
            <p className="text-danger-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-600" />
              基本信息
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务标题 <span className="text-danger-600">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入任务标题"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务类型 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  {TASK_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务优先级 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  {PRIORITIES.map(priority => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  任务状态
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  {TASK_STATUSES.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  截止日期
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 关联信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-primary-600" />
              关联信息
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  关联客户
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value)
                      setFormData(prev => ({ ...prev, customerId: '', dealId: '' }))
                    }}
                    onFocus={() => customerSearch && setShowCustomerDropdown(true)}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="搜索客户名称..."
                  />
                  {showCustomerDropdown && customers.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {customers.map(customer => (
                        <button
                          key={customer.id}
                          type="button"
                          onClick={() => selectCustomer(customer)}
                          className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center justify-between"
                        >
                          <span>{customer.name}</span>
                          <span className="text-sm text-gray-500">{customer.phone}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  关联商机
                </label>
                <select
                  name="dealId"
                  value={formData.dealId || ''}
                  onChange={handleChange}
                  disabled={!formData.customerId}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <option value="">请先选择客户</option>
                  {deals.map(deal => (
                    <option key={deal.id} value={deal.id}>
                      {deal.title} (¥{deal.value.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 任务描述 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-600" />
              任务描述
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                详细描述
              </label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                placeholder="请输入任务详细描述、注意事项等"
              />
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <Link href="/tasks" className="btn btn-outline">
              取消
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {submitting ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
