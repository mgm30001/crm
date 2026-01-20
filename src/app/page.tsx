import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-600 to-primary-800">
      <div className="text-center text-white mb-8">
        <h1 className="text-5xl font-bold mb-4">装修CRM系统</h1>
        <p className="text-xl opacity-90">专业的装修行业客户关系管理解决方案</p>
      </div>
      
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">欢迎使用</h2>
        
        <div className="space-y-4">
          <Link 
            href="/login"
            className="block w-full btn btn-primary text-center"
          >
            登录系统
          </Link>
          
          <Link 
            href="/dashboard"
            className="block w-full btn btn-outline text-center"
          >
            进入仪表板
          </Link>
        </div>
        
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500 text-center">
            还没有账号？<Link href="/register" className="text-primary-600 hover:underline">立即注册</Link>
          </p>
        </div>
      </div>
      
      <div className="mt-12 text-white opacity-75 text-sm">
        <p>© 2024 装修CRM系统 - 企业级解决方案</p>
      </div>
    </div>
  )
}
