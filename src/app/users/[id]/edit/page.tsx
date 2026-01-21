'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Save,
  User,
  Mail,
  Phone,
  Shield,
  Eye,
  EyeOff,
} from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: string
  phone?: string
  avatar?: string
  isActive: boolean
}

export default function EditUserPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'DESIGNER',
    isActive: true,
  })
  const [currentUser, setCurrentUser] = useState<{ userId: string; role: string } | null>(null)

  interface UserFormData {
    name: string
    email: string
    phone: string
    password: string
    role: string
    isActive: boolean
  }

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
            role: payload.role,
          })
        }
      } catch (e) {
        console.error('解析用户信息失败:', e)
      }
    }

    if (userId) {
      fetchUser()
    }
  }, [userId])

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/users/${userId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      const data = await response.json()

      if (data.success && data.data) {
        const user = data.data
        setFormData({
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          password: '',
          role: user.role,
          isActive: user.isActive,
        })
      } else {
        alert(data.error || '获取用户失败')
        router.push('/users')
      }
    } catch (error) {
      console.error('获取用户失败:', error)
      alert('获取用户失败')
      router.push('/users')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const token = localStorage.getItem('auth_token')
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        alert('用户更新成功')
        router.push(`/users/${userId}`)
      } else {
        alert(data.error || '更新失败')
      }
    } catch (error) {
      console.error('更新用户错误:', error)
      alert('更新失败，请稍后重试')
    } finally {
      setSaving(false)
    }
  }

  const getRoleBadge = (role: string) => {
    const config: Record<string, { style: string; label: string }> = {
      ADMIN: { style: 'bg-red-100 text-red-800', label: '管理员' },
      MANAGER: { style: 'bg-purple-100 text-purple-800', label: '经理' },
      DESIGNER: { style: 'bg-blue-100 text-blue-800', label: '设计师' },
      CONTRACTOR: { style: 'bg-orange-100 text-orange-800', label: '施工负责人' },
      SALES: { style: 'bg-green-100 text-green-800', label: '销售' },
      VIEWER: { style: 'bg-gray-100 text-gray-800', label: '只读用户' },
    }
    const { style, label } = config[role] || { style: 'bg-gray-100 text-gray-800', label: role }
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${style}`}>
        {label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  const isAdmin = currentUser?.role === 'ADMIN'
  const isSelf = currentUser?.userId === userId

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href={`/users/${userId}`} className="mr-4 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">编辑用户</h1>
            </div>
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="btn btn-primary flex items-center"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 基本信息 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">基本信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  姓名 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入姓名"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  电子邮箱 <span className="text-danger-600">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入邮箱"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder="请输入电话"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  新密码 {!isSelf && <span className="text-gray-400">(留空不修改)</span>}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pr-10 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    placeholder={isSelf ? "请输入新密码" : "留空保持原密码"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 角色和权限 */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">角色和权限</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  用户角色 {isSelf && <span className="text-gray-400">(不能修改自己的角色)</span>}
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    disabled={!isAdmin || isSelf}
                  >
                    {isAdmin ? (
                      <>
                        <option value="ADMIN">管理员</option>
                        <option value="MANAGER">经理</option>
                        <option value="SALES">销售</option>
                        <option value="DESIGNER">设计师</option>
                        <option value="CONTRACTOR">施工负责人</option>
                        <option value="VIEWER">只读用户</option>
                      </>
                    ) : (
                      <>
                        <option value="SALES">销售</option>
                        <option value="DESIGNER">设计师</option>
                        <option value="CONTRACTOR">施工负责人</option>
                        <option value="VIEWER">只读用户</option>
                      </>
                    )}
                  </select>
                </div>
                {!isAdmin && (
                  <p className="mt-1 text-sm text-gray-500">
                    只有管理员可以分配管理员角色
                  </p>
                )}
                {isSelf && (
                  <p className="mt-1 text-sm text-gray-500">
                    不能修改自己的角色
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">账户状态</label>
                <div className="flex items-center h-10">
                  <label className="flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      className="sr-only"
                    />
                    <div className={`relative w-10 h-6 rounded-full transition-colors ${
                      formData.isActive ? 'bg-primary-500' : 'bg-gray-300'
                    }`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        formData.isActive ? 'left-5 transform' : 'left-1'
                      }`} />
                    </div>
                    <span className="ml-3 text-sm text-gray-700">
                      {formData.isActive ? '启用' : '禁用'}
                    </span>
                  </label>
                </div>
                {!isAdmin && (
                  <p className="mt-1 text-sm text-gray-500">
                    只有管理员可以禁用账户
                  </p>
                )}
                {isSelf && formData.isActive === false && (
                  <p className="mt-1 text-sm text-red-500">
                    不能禁用当前登录账户
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 提交按钮 */}
          <div className="flex justify-end space-x-4">
            <Link href={`/users/${userId}`} className="btn btn-outline">
              取消
            </Link>
            <button
              type="submit"
              disabled={saving || (!isAdmin && formData.role === 'ADMIN')}
              className="btn btn-primary"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
