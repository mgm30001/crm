import { NextResponse } from 'next/server'
import { clearTokenCookie } from '@/lib/auth'

export async function POST() {
  try {
    // 清除令牌Cookie
    clearTokenCookie()

    return NextResponse.json({
      success: true,
      message: '退出成功',
    })
  } catch (error) {
    console.error('退出错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
