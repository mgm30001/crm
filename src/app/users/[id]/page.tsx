'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Edit,
  User,
  Mail,
  Phone,
  Shield,
  Calendar,
  CheckCircle,
  XCircle,
} from 'lucide-react'

interface User {
  id: string
  name: string
  email: string
  role: string
  phone?: string
  avatar?: string
  isActive: boolean
  createdAt: string
  lastLoginAt?: string
}

export default function UserDetailPage() {
  const params = useParams()
  const userId = params.id as string

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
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
        setUser(data.data)
      } else {
        setError(data.error || '用户不存在')
      }
    } catch (error) {
      console.error('获取用户失败:', error)
      setError('获取用户失败')
    } finally {
      setLoading(false)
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

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('zh-CN')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">加载中...</div>
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">{error || '用户不存在'}</div>
          <Link href="/users" className="btn btn-primary">
            返回用户列表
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
              <Link href="/users" className="mr-4 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <h1 className="text-xl font-bold text-gray-800">用户详情</h1>
            </div>
            <Link
              href={`/users/${user.id}/edit`}
              className="btn btn-primary flex items-center"
            >
              <Edit className="w-4 h-4 mr-2" />
              编辑用户
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 基本信息 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-20 h-20 rounded-full object-cover" />
                ) : (
                  <User className="w-10 h-10 text-primary-600" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{user.name}</h2>
                <p className="text-gray-500 mt-1">{getRoleBadge(user.role)}</p>
              </div>
            </div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              user.isActive 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {user.isActive ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-1" />
                  启用
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 mr-1" />
                  禁用
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：用户信息 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 联系信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">联系信息</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 mr-3 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">电子邮箱</p>
                    <p className="font-medium text-gray-800">{user.email}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="w-5 h-5 mr-3 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">联系电话</p>
                    <p className="font-medium text-gray-800">{user.phone || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 角色信息 */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">角色权限</h3>
              <div className="flex items-center p-4 bg-gray-50 rounded-lg">
                <Shield className="w-10 h-10 mr-4 text-primary-600" />
                <div>
                  <p className="font-medium text-gray-800">{getRoleBadge(user.role)}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {user.role === 'ADMIN' && '拥有所有权限，可以管理系统所有功能'}
                    {user.role === 'MANAGER' && '拥有管理权限，可以管理团队和项目'}
                    {user.role === 'DESIGNER' && '负责项目设计和方案制作'}
                    {user.role === 'CONTRACTOR' && '负责项目施工管理'}
                    {user.role === 'SALES' && '负责客户跟进和销售'}
                    {user.role === 'VIEWER' && '仅可查看信息，无法修改'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 右侧：时间信息 */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">时间信息</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">创建时间</p>
                    <p className="font-medium text-gray-800">{formatDate(user.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm text-gray-500">最后登录</p>
                    <p className="font-medium text-gray-800">{formatDate(user.lastLoginAt)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 用户ID */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">用户ID</h3>
              <p className="text-sm text-gray-600 font-mono break-all">{user.id}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
