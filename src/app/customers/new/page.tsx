'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Save, 
  User, 
  Building2,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Calendar,
  FileText
} from 'lucide-react'

interface CustomerFormData {
  name: string
  type: 'INDIVIDUAL' | 'COMPANY'
  phone: string
  email: string
  wechat?: string
  source: string
  industry?: string
  city?: string
  address?: string
  decorationType: string
  budget?: number
  budgetRange?: string
  propertyType?: string
  propertyArea?: number
  expectedStartDate?: string
  description?: string
}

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

const BUDGET_RANGES = [
  { value: 'BELOW_50K', label: '5万以下' },
  { value: 'RANGE_50K_100K', label: '5-10万' },
  { value: 'RANGE_100K_200K', label: '10-20万' },
  { value: 'RANGE_200K_500K', label: '20-50万' },
  { value: 'RANGE_500K_1M', label: '50-100万' },
  { value: 'ABOVE_1M', label: '100万以上' },
]

const PROPERTY_TYPES = [
  { value: 'APARTMENT', label: '公寓' },
  { value: 'VILLA', label: '别墅' },
  { value: 'TOWNHOUSE', label: '联排别墅' },
  { value: 'OFFICE_BUILDING', label: '办公楼' },
  { value: 'SHOP', label: '商铺' },
  { value: 'RESTAURANT', label: '餐厅' },
  { value: 'HOTEL', label: '酒店' },
  { value: 'OTHER', label: '其他' },
]

const CUSTOMER_SOURCES = [
  { value: 'REFERRAL', label: '朋友推荐' },
  { value: 'WEBSITE', label: '官网咨询' },
  { value: 'SOCIAL_MEDIA', label: '社交媒体' },
  { value: 'EXHIBITION', label: '展会' },
  { value: 'ADVERTISING', label: '广告' },
  { value: 'DIRECT_MARKETING', label: '直投' },
  { value: 'PARTNER', label: '合作伙伴' },
  { value: 'OTHER', label: '其他' },
]

export default function NewCustomerPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState<CustomerFormData>({
    name: '',
    type: 'INDIVIDUAL',
    phone: '',
    email: '',
    source: '',
    decorationType: '',
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // 获取认证令牌
      const token = localStorage.getItem('auth_token')
      
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        router.push('/customers')
      } else {
        setError(data.error || '创建客户失败')
      }
    } catch (err) {
      setError('网络错误，请稍后重试')
      console.error('创建客户失败:', err)
    } finally {
      setLoading(false)
    }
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
              <h1 className="text-xl font-bold text-gray-800">新增客户</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/customers" className="btn btn-outline">
                取消
              </Link>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn btn-primary flex items-center"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? '保存中...' : '保存'}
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
              <User className="w-5 h-5 mr-2 text-primary-600" />
              基本信息
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  客户名称 <span className="text-danger-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入客户名称"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  客户类型 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="INDIVIDUAL">个人客户</option>
                  <option value="COMPANY">企业客户</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  联系电话 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入联系电话"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  电子邮箱
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入电子邮箱"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  微信号
                </label>
                <input
                  type="text"
                  name="wechat"
                  value={formData.wechat || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入微信号"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  客户来源 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择客户来源</option>
                  {CUSTOMER_SOURCES.map(source => (
                    <option key={source.value} value={source.value}>
                      {source.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  所在城市
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="city"
                    value={formData.city || ''}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入所在城市"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  所属行业
                </label>
                <input
                  type="text"
                  name="industry"
                  value={formData.industry || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入所属行业"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  详细地址
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入详细地址"
                />
              </div>
            </div>
          </div>

          {/* 装修需求 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Building2 className="w-5 h-5 mr-2 text-primary-600" />
              装修需求
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  装修类型 <span className="text-danger-600">*</span>
                </label>
                <select
                  name="decorationType"
                  value={formData.decorationType}
                  onChange={handleChange}
                  required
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
                  预算范围
                </label>
                <select
                  name="budgetRange"
                  value={formData.budgetRange || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择预算范围</option>
                  {BUDGET_RANGES.map(range => (
                    <option key={range.value} value={range.value}>
                      {range.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  预算金额（元）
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
                    placeholder="请输入预算金额"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  房产类型
                </label>
                <select
                  name="propertyType"
                  value={formData.propertyType || ''}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择房产类型</option>
                  {PROPERTY_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  期望开工日期
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="date"
                    name="expectedStartDate"
                    value={formData.expectedStartDate || ''}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>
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
                客户描述
              </label>
              <textarea
                name="description"
                value={formData.description || ''}
                onChange={handleChange}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                placeholder="请输入客户描述或其他备注信息"
              />
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <Link href="/customers" className="btn btn-outline">
              取消
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {loading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
