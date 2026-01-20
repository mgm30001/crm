import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

// 获取单个客户详情
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证认证
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效' },
        { status: 401 }
      )
    }

    const { id } = params

    // 获取客户
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
            phone: true,
          },
        },
        contacts: true,
        deals: {
          include: {
            owner: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        activities: {
          include: {
            owner: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        projects: {
          include: {
            designer: {
              select: {
                id: true,
                name: true,
              },
            },
            contractor: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
        preferences: true,
        _count: {
          select: {
            contacts: true,
            deals: true,
            activities: true,
            projects: true,
          },
        },
      },
    })

    if (!customer) {
      return NextResponse.json(
        { success: false, error: '客户不存在' },
        { status: 404 }
      )
    }

    // 检查权限
    if (payload.role !== 'ADMIN' && payload.role !== 'MANAGER') {
      if (customer.ownerId !== payload.userId && customer.teamId !== payload.teamId) {
        return NextResponse.json(
          { success: false, error: '无权访问此客户' },
          { status: 403 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      data: customer,
    })
  } catch (error) {
    console.error('获取客户详情错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 更新客户
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证认证
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效' },
        { status: 401 }
      )
    }

    const { id } = params
    const body = await request.json()

    // 检查客户是否存在
    const existingCustomer = await prisma.customer.findUnique({
      where: { id },
    })

    if (!existingCustomer) {
      return NextResponse.json(
        { success: false, error: '客户不存在' },
        { status: 404 }
      )
    }

    // 检查权限
    if (payload.role !== 'ADMIN' && payload.role !== 'MANAGER') {
      if (existingCustomer.ownerId !== payload.userId) {
        return NextResponse.json(
          { success: false, error: '无权修改此客户' },
          { status: 403 }
        )
      }
    }

    // 更新客户
    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: body.name,
        type: body.type,
        industry: body.industry,
        phone: body.phone,
        email: body.email,
        website: body.website,
        address: body.address,
        city: body.city,
        source: body.source,
        status: body.status,
        notes: body.notes,
        tags: body.tags,
        // 装修行业特定字段
        decorationType: body.decorationType,
        propertyType: body.propertyType,
        propertyAddress: body.propertyAddress,
        propertyArea: body.propertyArea ? parseFloat(body.propertyArea) : undefined,
        decorationStyle: body.decorationStyle,
        budget: body.budget ? parseFloat(body.budget) : undefined,
        budgetRange: body.budgetRange,
        expectedStartDate: body.expectedStartDate ? new Date(body.expectedStartDate) : undefined,
        expectedEndDate: body.expectedEndDate ? new Date(body.expectedEndDate) : undefined,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: customer,
      message: '客户更新成功',
    })
  } catch (error) {
    console.error('更新客户错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 删除客户（软删除）
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 验证认证
    const authHeader = request.headers.get('authorization')
    const token = extractTokenFromHeader(authHeader)
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      )
    }

    const payload = verifyToken(token)
    if (!payload) {
      return NextResponse.json(
        { success: false, error: '令牌无效' },
        { status: 401 }
      )
    }

    const { id } = params

    // 检查客户是否存在
    const existingCustomer = await prisma.customer.findUnique({
      where: { id },
    })

    if (!existingCustomer) {
      return NextResponse.json(
        { success: false, error: '客户不存在' },
        { status: 404 }
      )
    }

    // 检查权限（只有管理员可以删除）
    if (payload.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: '无权删除此客户，只有管理员可以删除客户' },
        { status: 403 }
      )
    }

    // 软删除 - 将状态设为非活跃
    await prisma.customer.update({
      where: { id },
      data: { status: 'INACTIVE' },
    })

    return NextResponse.json({
      success: true,
      message: '客户已删除',
    })
  } catch (error) {
    console.error('删除客户错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
