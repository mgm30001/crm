'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Save, 
  DollarSign, 
  Building2,
  Calendar,
  User,
  FileText,
  Search
} from 'lucide-react'

interface DealFormData {
  title: string
  customerId: string
  value: number
  stage: string
  probability: number
  expectedCloseDate: string
  source: string
  description?: string
  decorationType?: string
  budget?: number
  propertyArea?: number
}

interface Customer {
  id: string
  name: string
  phone: string
  decorationType?: string
  budget?: number
}

const DEAL_STAGES = [
  { value: 'LEAD', label: '线索获取', probability: 10 },
  { value: 'QUALIFICATION', label: '需求确认', probability: 25 },
  { value: 'PROPOSAL', label: '方案报价', probability: 50 },
  { value: 'NEGOTIATION', label: '商务谈判', probability: 75 },
  { value: 'CLOSED_WON', label: '合同签订', probability: 100 },
]

const DECORATION_TYPES = [
  { value: 'FULL_RENOVATION', label: '全屋装修' },
  { value: 'PARTIAL_RENOVATION', label: '局部装修' },
  { value: 'SOFT_DECORATION', label: '软装设计' },
  { value: 'HARD_DECORATION', label: '硬装施工' },
  { value: 'DESIGN_ONLY', label: '纯设计' },
  { value: 'COMMERCIAL', label: '商业装修' },
  { value: 'OFFICE', label: '办公室装修' },
  { value: 'RETAIL', label: '门店装修' },
  { value: 'RENOVATION_REPAIR', label: '翻新维修' },
]

export default function NewDealPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [customerSearch, setCustomerSearch] = useState('')
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)
  
  const [formData, setFormData] = useState<DealFormData>({
    title: '',
    customerId: '',
    value: 0,
    stage: 'LEAD',
    probability: 10,
    expectedCloseDate: '',
    source: '',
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
          { id: '1', name: '张三', phone: '13800138001', decorationType: 'FULL_RENOVATION', budget: 200000 },
          { id: '2', name: 'ABC科技有限公司', phone: '010-12345678', decorationType: 'OFFICE', budget: 500000 },
        ])
        setShowCustomerDropdown(true)
      }
    }

    const debounce = setTimeout(searchCustomers, 300)
    return () => clearTimeout(debounce)
  }, [customerSearch])

  // 更新阶段时自动更新概率
  const handleStageChange = (stage: string) => {
    const stageConfig = DEAL_STAGES.find(s => s.value === stage)
    setFormData(prev => ({
      ...prev,
      stage,
      probability: stageConfig?.probability || 10,
    }))
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    if (name === 'value' || name === 'probability') {
      setFormData(prev => ({
        ...prev,
        [name]: parseFloat(value) || 0,
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }))
    }
  }

  const selectCustomer = (customer: Customer) => {
    setFormData(prev => ({
      ...prev,
      customerId: customer.id,
      title: `${customer.name}的装修项目`,
      decorationType: customer.decorationType,
      budget: customer.budget,
    }))
    setCustomerSearch(customer.name)
    setShowCustomerDropdown(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/deals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/deals')
      } else {
        setError(data.error || '创建商机失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
      console.error('创建商机失败:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 0,
    }).format(amount)
  }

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
              <h1 className="text-xl font-bold text-gray-800">创建商机</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/deals" className="btn btn-outline">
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
              <Building2 className="w-5 h-5 mr-2 text-primary-600" />
              基本信息
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  关联客户 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value)
                      setFormData(prev => ({ ...prev, customerId: '' }))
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
                {formData.customerId && (
                  <p className="text-sm text-success-600 mt-1">
                    ✓ 已选择客户
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  商机名称 <span className="text-danger-600">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入商机名称"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  商机金额 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    name="value"
                    value={formData.value || ''}
                    onChange={handleChange}
                    required
                    min="0"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入商机金额"
                  />
                </div>
                {formData.value > 0 && (
                  <p className="text-sm text-gray-500 mt-1">
                    约 {formatCurrency(formData.value)}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  销售阶段 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="stage"
                  value={formData.stage}
                  onChange={(e) => handleStageChange(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  {DEAL_STAGES.map(stage => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label} ({stage.probability}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  成交概率
                </label>
                <div className="flex items-center">
                  <input
                    type="range"
                    name="probability"
                    value={formData.probability}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    step="5"
                    className="flex-1 mr-3"
                  />
                  <span className="text-sm font-medium text-gray-700 w-12">
                    {formData.probability}%
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  预计成交日期
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    name="expectedCloseDate"
                    value={formData.expectedCloseDate}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  商机来源
                </label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择商机来源</option>
                  <option value="REFERRAL">客户转介绍</option>
                  <option value="EXISTING">现有客户</option>
                  <option value="CAMPAIGN">市场活动</option>
                  <option value="COLD_CALL">冷访</option>
                  <option value="ONLINE">线上咨询</option>
                  <option value="EXHIBITION">展会</option>
                  <option value="OTHER">其他</option>
                </select>
              </div>
            </div>
          </div>

          {/* 装修需求信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-primary-600" />
              装修需求信息
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  装修类型
                </label>
                <select
                  name="decorationType"
                  value={formData.decorationType || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择装修类型</option>
                  {DECORATION_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  装修预算
                </label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget || ''}
                    onChange={handleChange}
                    min="0"
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入装修预算"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  房产面积（平方米）
                </label>
                <input
                  type="number"
                  name="propertyArea"
                  value={formData.propertyArea || ''}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入房产面积"
                />
              </div>
            </div>
          </div>

          {/* 备注信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-primary-600" />
              备注信息
            </h2>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                商机描述
              </label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                placeholder="请输入商机描述或其他备注信息"
              />
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <Link href="/deals" className="btn btn-outline">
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
