'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Save,
  Search,
  Building2,
  MapPin,
  Ruler,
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
}

interface Project {
  id: string
  name: string
  customerId: string
  customerName: string
  type: string
  propertyType: string
  propertyAddress: string
  propertyArea: string
  decorationStyle: string
  budget: string
  designFee: string
  constructionFee: string
  budgetRange: string
  phase: string
  designStage: string
  constructionStage: string
  startDate: string
  expectedEndDate: string
  notes: string
  designerId: string
  contractorId: string
}

export default function EditProjectPage() {
  const router = useRouter()
  const params = useParams()
  const projectId = params.id as string

  const [customers, setCustomers] = useState<Customer[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)
  const [formData, setFormData] = useState<Project>({
    id: '',
    name: '',
    customerId: '',
    customerName: '',
    type: 'FULL_RENOVATION',
    propertyType: 'APARTMENT',
    propertyAddress: '',
    propertyArea: '',
    decorationStyle: '',
    budget: '',
    designFee: '',
    constructionFee: '',
    budgetRange: 'RANGE_100K_200K',
    phase: 'DESIGN',
    designStage: 'MEASUREMENT',
    constructionStage: '',
    startDate: '',
    expectedEndDate: '',
    notes: '',
    designerId: '',
    contractorId: '',
  })

  useEffect(() => {
    if (projectId) {
      fetchProject()
    }
    fetchCustomers()
    fetchUsers()
  }, [projectId])

  const fetchProject = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/projects/${projectId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success && data.data) {
        const project = data.data
        setFormData({
          id: project.id,
          name: project.name,
          customerId: project.customerId,
          customerName: project.customer?.name || '',
          type: project.type,
          propertyType: project.propertyType,
          propertyAddress: project.propertyAddress || '',
          propertyArea: project.propertyArea ? String(project.propertyArea) : '',
          decorationStyle: project.decorationStyle || '',
          budget: project.budget ? String(project.budget) : '',
          designFee: project.designFee ? String(project.designFee) : '',
          constructionFee: project.constructionFee ? String(project.constructionFee) : '',
          budgetRange: project.budgetRange,
          phase: project.phase,
          designStage: project.designStage || '',
          constructionStage: project.constructionStage || '',
          startDate: project.startDate ? project.startDate.split('T')[0] : '',
          expectedEndDate: project.expectedEndDate ? project.expectedEndDate.split('T')[0] : '',
          notes: project.notes || '',
          designerId: project.designerId || '',
          contractorId: project.contractorId || '',
        })
      }
    } catch (error) {
      console.error('获取项目失败:', error)
      alert('获取项目失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch('/api/customers?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success && data.data) {
        setCustomers(data.data.customers)
      }
    } catch (error) {
      console.error('获取客户列表失败:', error)
    }
  }

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch('/api/users', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()
      if (data.success && data.data) {
        setUsers(data.data.users)
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        alert('项目更新成功')
        router.push('/projects')
      } else {
        alert(data.error || '更新失败')
      }
    } catch (error) {
      console.error('更新项目错误:', error)
      alert('更新失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  const handleCustomerSelect = (customer: Customer) => {
    setFormData({
      ...formData,
      customerId: customer.id,
      customerName: customer.name,
    })
    setShowCustomerDropdown(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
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
              <h1 className="text-xl font-bold text-gray-800">编辑项目</h1>
            </div>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="btn btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? '保存中...' : '保存项目'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">基本信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  项目名称 <span className="text-danger-600">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入项目名称"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  关联客户 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.customerName}
                      onChange={(e) => {
                        setFormData({ ...formData, customerName: e.target.value, customerId: '' })
                        setShowCustomerDropdown(true)
                      }}
                      onFocus={() => setShowCustomerDropdown(true)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                      placeholder="搜索客户..."
                    />
                  </div>
                  {showCustomerDropdown && formData.customerName && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {customers
                        .filter(c => c.name.toLowerCase().includes(formData.customerName.toLowerCase()))
                        .map(customer => (
                          <button
                            key={customer.id}
                            type="button"
                            onClick={() => handleCustomerSelect(customer)}
                            className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
                          >
                            <Building2 className="w-4 h-4 mr-2 text-gray-400" />
                            <div>
                              <p className="font-medium">{customer.name}</p>
                              <p className="text-sm text-gray-500">{customer.phone || '-'}</p>
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">装修类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="FULL_RENOVATION">全屋装修</option>
                  <option value="PARTIAL_RENOVATION">局部装修</option>
                  <option value="SOFT_DECORATION">软装设计</option>
                  <option value="HARD_DECORATION">硬装施工</option>
                  <option value="DESIGN_ONLY">纯设计</option>
                  <option value="COMMERCIAL">商业装修</option>
                  <option value="OFFICE">办公室装修</option>
                  <option value="RETAIL">门店装修</option>
                  <option value="RENOVATION_REPAIR">翻新维修</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">房产类型</label>
                <select
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="APARTMENT">公寓</option>
                  <option value="VILLA">别墅</option>
                  <option value="TOWNHOUSE">联排别墅</option>
                  <option value="OFFICE_BUILDING">写字楼</option>
                  <option value="SHOP">商铺</option>
                  <option value="RESTAURANT">餐厅</option>
                  <option value="HOTEL">酒店</option>
                  <option value="OTHER">其他</option>
                </select>
              </div>
            </div>
          </div>

          {/* 项目地址 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">项目地址</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">详细地址</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={formData.propertyAddress}
                    onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入项目详细地址"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">面积 (㎡)</label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="number"
                    value={formData.propertyArea}
                    onChange={(e) => setFormData({ ...formData, propertyArea: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入面积"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">装修风格</label>
                <input
                  type="text"
                  value={formData.decorationStyle}
                  onChange={(e) => setFormData({ ...formData, decorationStyle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="如：现代简约、新中式"
                />
              </div>
            </div>
          </div>

          {/* 项目阶段 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">项目阶段</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">主阶段</label>
                <select
                  value={formData.phase}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    phase: e.target.value,
                    designStage: e.target.value === 'DESIGN' ? 'MEASUREMENT' : '',
                    constructionStage: e.target.value === 'CONSTRUCTION' ? '' : '',
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="DESIGN">设计阶段</option>
                  <option value="CONSTRUCTION">施工阶段</option>
                </select>
              </div>

              {formData.phase === 'DESIGN' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">设计阶段</label>
                  <select
                    value={formData.designStage}
                    onChange={(e) => setFormData({ ...formData, designStage: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="MEASUREMENT">量房</option>
                    <option value="SCHEMATIC">方案</option>
                    <option value="CONSTRUCTION_DRAWING">施工图</option>
                    <option value="QUOTATION">报价</option>
                    <option value="CONTRACT">合同</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">施工阶段</label>
                  <select
                    value={formData.constructionStage}
                    onChange={(e) => setFormData({ ...formData, constructionStage: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">请选择施工阶段</option>
                    <option value="DEMOLITION">拆除</option>
                    <option value="WATER_ELECTRIC">水电</option>
                    <option value="TILING">瓦工</option>
                    <option value="CARPENTRY">木工</option>
                    <option value="PAINTING">油漆</option>
                    <option value="INSTALLATION">安装</option>
                    <option value="ACCEPTANCE">验收</option>
                    <option value="COMPLETED">完工</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* 预算信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">预算信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">预算金额 (元)</label>
                <input
                  type="number"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入预算金额"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">设计费 (元)</label>
                <input
                  type="number"
                  value={formData.designFee}
                  onChange={(e) => setFormData({ ...formData, designFee: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入设计费"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">工程费 (元)</label>
                <input
                  type="number"
                  value={formData.constructionFee}
                  onChange={(e) => setFormData({ ...formData, constructionFee: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  placeholder="请输入工程费"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">预算范围</label>
              <select
                value={formData.budgetRange}
                onChange={(e) => setFormData({ ...formData, budgetRange: e.target.value })}
                className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">请选择预算范围</option>
                <option value="BELOW_50K">5万以下</option>
                <option value="RANGE_50K_100K">5-10万</option>
                <option value="RANGE_100K_200K">10-20万</option>
                <option value="RANGE_200K_500K">20-50万</option>
                <option value="RANGE_500K_1M">50-100万</option>
                <option value="ABOVE_1M">100万以上</option>
              </select>
            </div>
          </div>

          {/* 时间安排 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">时间安排</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">预计开工日期</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">预计完工日期</label>
                <input
                  type="date"
                  value={formData.expectedEndDate}
                  onChange={(e) => setFormData({ ...formData, expectedEndDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* 团队成员 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">团队成员</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">设计师</label>
                <select
                  value={formData.designerId}
                  onChange={(e) => setFormData({ ...formData, designerId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择设计师</option>
                  {users.filter(u => u.role === 'DESIGNER' || u.role === 'ADMIN' || u.role === 'MANAGER').map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">施工负责人</label>
                <select
                  value={formData.contractorId}
                  onChange={(e) => setFormData({ ...formData, contractorId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">请选择施工负责人</option>
                  {users.filter(u => u.role === 'CONTRACTOR' || u.role === 'ADMIN' || u.role === 'MANAGER').map(user => (
                    <option key={user.id} value={user.id}>{user.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* 备注 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">备注</h2>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
              placeholder="请输入备注信息"
            />
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <Link href="/projects" className="btn btn-outline">
              取消
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary"
            >
              {saving ? '保存中...' : '保存项目'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
