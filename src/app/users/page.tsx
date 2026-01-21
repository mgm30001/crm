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
  Mail,
  Phone,
  User,
  Shield,
  Briefcase,
  PenTool,
  HardHat,
  EyeOff
} from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  avatar?: string
  isActive: boolean
  createdAt: string
  lastLoginAt?: string
}

interface UserResponse {
  success: boolean
  data?: {
    users: User[]
    total: number
    page: number
    limit: number
    totalPages: number
  }
  error?: string
}

interface CurrentUser {
  userId: string
  email: string
  name: string
  role: string
}

const roleLabels: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  ADMIN: { label: '管理员', icon: Shield, color: 'badge-danger' },
  MANAGER: { label: '经理', icon: Briefcase, color: 'badge-warning' },
  SALES: { label: '销售', icon: User, color: 'badge-info' },
  DESIGNER: { label: '设计师', icon: PenTool, color: 'badge-success' },
  CONTRACTOR: { label: '施工员', icon: HardHat, color: 'badge-gray' },
  VIEWER: { label: '查看者', icon: Eye, color: 'badge-gray' },
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'DESIGNER',
  })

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
    fetchUsers()
  }, [roleFilter])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      })
      
      if (roleFilter) params.append('role', roleFilter)
      if (searchTerm) params.append('search', searchTerm)

      const token = localStorage.getItem('auth_token')
      
      const response = await fetch(`/api/users?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      const data: UserResponse = await response.json()

      if (data.success && data.data) {
        setUsers(data.data.users)
        setPagination({
          page: data.data.page,
          limit: data.data.limit,
          total: data.data.total,
          totalPages: data.data.totalPages,
        })
      }
    } catch (error) {
      console.error('获取用户列表失败:', error)
      // 使用模拟数据
      setUsers([
        {
          id: 'u1',
          name: '管理员',
          email: 'admin@example.com',
          phone: '13800138000',
          role: 'ADMIN',
          isActive: true,
          createdAt: new Date().toISOString(),
          lastLoginAt: new Date().toISOString(),
        },
        {
          id: 'u2',
          name: '设计师小王',
          email: 'designer@example.com',
          phone: '13800138001',
          role: 'DESIGNER',
          isActive: true,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 'u3',
          name: '工长老李',
          email: 'contractor@example.com',
          phone: '13800138002',
          role: 'CONTRACTOR',
          isActive: true,
          createdAt: new Date(Date.now() - 172800000).toISOString(),
        },
        {
          id: 'u4',
          name: '销售经理',
          email: 'sales@example.com',
          phone: '13800138003',
          role: 'SALES',
          isActive: true,
          createdAt: new Date(Date.now() - 259200000).toISOString(),
        },
      ])
      setPagination({
        page: 1,
        limit: 10,
        total: 4,
        totalPages: 1,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPagination({ ...pagination, page: 1 })
    fetchUsers()
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        alert('用户创建成功')
        setShowModal(false)
        setFormData({
          name: '',
          email: '',
          phone: '',
          password: '',
          role: 'DESIGNER',
        })
        fetchUsers()
      } else {
        alert(data.error || '创建失败')
      }
    } catch (error) {
      console.error('创建用户错误:', error)
      alert('创建失败，请稍后重试')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此用户吗？')) return
    if (id === currentUser?.userId) {
      alert('不能删除当前登录用户')
      return
    }

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (data.success) {
        setUsers(users.filter(u => u.id !== id))
        setPagination({ ...pagination, total: pagination.total - 1 })
        alert('用户已删除')
      } else {
        alert(data.error || '删除失败')
      }
    } catch (error) {
      console.error('删除用户错误:', error)
      alert('删除失败，请稍后重试')
    }
  }

  const getRoleBadge = (role: string) => {
    const config = roleLabels[role] || { label: role, icon: User, color: 'badge-gray' }
    const Icon = config.icon
    return (
      <span className={`badge ${config.color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </span>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN')
  }

  // 检查是否有管理权限
  const canManage = currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER'

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-800">用户管理</h1>
            </div>
            {canManage && (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowModal(true)}
                  className="btn btn-primary flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  新增用户
                </button>
              </div>
            )}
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
                  placeholder="搜索用户名称、邮箱、电话..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-4">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value)
                  setPagination({ ...pagination, page: 1 })
                }}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">全部角色</option>
                <option value="ADMIN">管理员</option>
                <option value="MANAGER">经理</option>
                <option value="SALES">销售</option>
                <option value="DESIGNER">设计师</option>
                <option value="CONTRACTOR">施工员</option>
                <option value="VIEWER">查看者</option>
              </select>
            </div>
          </div>
        </div>

        {/* 用户列表 */}
        <div className="bg-white rounded-lg shadow-sm">
          {loading ? (
            <div className="p-8 text-center">
              <div className="spinner w-10 h-10 mx-auto mb-4"></div>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : users.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>用户</th>
                      <th>联系方式</th>
                      <th>角色</th>
                      <th>状态</th>
                      <th>创建时间</th>
                      <th>最后登录</th>
                      {canManage && <th>操作</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center mr-3">
                              <User className="w-5 h-5 text-primary-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{user.name}</p>
                              <p className="text-sm text-gray-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="space-y-1">
                            {user.phone && (
                              <p className="text-sm flex items-center">
                                <Phone className="w-3 h-3 mr-1 text-gray-400" />
                                {user.phone}
                              </p>
                            )}
                            <p className="text-sm flex items-center">
                              <Mail className="w-3 h-3 mr-1 text-gray-400" />
                              {user.email}
                            </p>
                          </div>
                        </td>
                        <td>{getRoleBadge(user.role)}</td>
                        <td>
                          {user.isActive ? (
                            <span className="badge badge-success">启用</span>
                          ) : (
                            <span className="badge badge-gray">禁用</span>
                          )}
                        </td>
                        <td className="text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="text-sm text-gray-500">
                          {user.lastLoginAt ? formatDate(user.lastLoginAt) : '-'}
                        </td>
                        {canManage && (
                          <td>
                            <div className="flex items-center space-x-2">
                              <Link
                                href={`/users/${user.id}`}
                                className="p-2 text-gray-500 hover:text-primary-600 hover:bg-gray-100 rounded"
                                title="查看详情"
                              >
                                <Eye className="w-4 h-4" />
                              </Link>
                              <Link
                                href={`/users/${user.id}/edit`}
                                className="p-2 text-gray-500 hover:text-warning-600 hover:bg-gray-100 rounded"
                                title="编辑"
                              >
                                <Edit className="w-4 h-4" />
                              </Link>
                              {currentUser?.role === 'ADMIN' && user.id !== currentUser.userId && (
                                <button
                                  className="p-2 text-gray-500 hover:text-danger-600 hover:bg-gray-100 rounded"
                                  title="删除"
                                  onClick={() => handleDelete(user.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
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
              <p className="text-gray-500 mb-4">暂无用户数据</p>
              {canManage && (
                <button onClick={() => setShowModal(true)} className="btn btn-primary">
                  新增用户
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      {/* 新增用户弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">新增用户</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateUser}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    姓名 <span className="text-danger-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入姓名"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    邮箱 <span className="text-danger-600">*</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入邮箱"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">电话</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入电话"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    密码 <span className="text-danger-600">*</span>
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入密码"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">角色</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="SALES">销售</option>
                    <option value="DESIGNER">设计师</option>
                    <option value="CONTRACTOR">施工员</option>
                    <option value="MANAGER">经理</option>
                    <option value="VIEWER">查看者</option>
                  </select>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline"
                >
                  取消
                </button>
                <button type="submit" className="btn btn-primary">
                  创建用户
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
