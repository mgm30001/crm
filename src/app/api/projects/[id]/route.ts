import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, extractTokenFromHeader } from '@/lib/auth'

// 获取单个项目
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

    const project = await prisma.decorationProject.findUnique({
      where: { id: params.id },
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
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
    })

    if (!project) {
      return NextResponse.json(
        { success: false, error: '项目不存在' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: project,
    })
  } catch (error) {
    console.error('获取项目错误:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}

// 更新项目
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

    const body = await request.json()

    // 验证必填字段
    if (!body.name) {
      return NextResponse.json(
        { success: false, error: '项目名称为必填项' },
        { status: 400 }
      )
    }

    if (!body.customerId) {
      return NextResponse.json(
        { success: false, error: '客户为必填项' },
        { status: 400 }
      )
    }

    // 检查项目是否存在
    const existingProject = await prisma.decorationProject.findUnique({
      where: { id: params.id },
    })

    if (!existingProject) {
      return NextResponse.json(
        { success: false, error: '项目不存在' },
        { status: 404 }
      )
    }

    // 更新项目
    const project = await prisma.decorationProject.update({
      where: { id: params.id },
      data: {
        name: body.name,
        type: body.type || 'FULL_RENOVATION',
        propertyType: body.propertyType || 'APARTMENT',
        propertyAddress: body.propertyAddress || '',
        propertyArea: body.propertyArea ? parseFloat(body.propertyArea) : 0,
        decorationStyle: body.decorationStyle || null,
        budget: body.budget ? parseFloat(body.budget) : 0,
        designFee: body.designFee ? parseFloat(body.designFee) : null,
        constructionFee: body.constructionFee ? parseFloat(body.constructionFee) : null,
        budgetRange: body.budgetRange || 'RANGE_100K_200K',
        status: body.status || 'PLANNING',
        phase: body.phase || 'DESIGN',
        designStage: body.designStage || null,
        constructionStage: body.constructionStage || null,
        stage: body.stage || 'MEASUREMENT',
        progress: body.progress ? parseInt(body.progress) : 0,
        startDate: body.startDate ? new Date(body.startDate) : null,
        expectedEndDate: body.expectedEndDate ? new Date(body.expectedEndDate) : null,
        notes: body.notes || null,
        customerId: body.customerId,
        designerId: body.designerId || null,
        contractorId: body.contractorId || null,
      } as any,
      include: {
        customer: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
          },
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      data: project,
      message: '项目更新成功',
    })
  } catch (error) {
    console.error('更新项目错误:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    return NextResponse.json(
      { success: false, error: `服务器错误: ${errorMessage}` },
      { status: 500 }
    )
  }
}

// 删除项目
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

    // 检查项目是否存在
    const existingProject = await prisma.decorationProject.findUnique({
      where: { id: params.id },
    })

    if (!existingProject) {
      return NextResponse.json(
        { success: false, error: '项目不存在' },
        { status: 404 }
      )
    }

    // 删除项目
    await prisma.decorationProject.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: '项目删除成功',
    })
  } catch (error) {
    console.error('删除项目错误:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    return NextResponse.json(
      { success: false, error: `服务器错误: ${errorMessage}` },
      { status: 500 }
    )
  }
}
