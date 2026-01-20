import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '装修CRM系统 - 企业级客户关系管理',
  description: '专业的装修行业客户关系管理系统，提供客户管理、项目跟踪、团队协作等功能',
  keywords: ['CRM', '装修', '客户管理', '项目管理', '企业级'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50">
          {children}
        </div>
      </body>
    </html>
  )
}
