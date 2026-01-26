#!/bin/bash

# ===========================================
# Vercel一键部署脚本
# ===========================================

echo "🚀 开始部署CRM系统到Vercel..."
echo ""

# 检查是否安装了Vercel CLI
if ! command -v vercel &> /dev/null; then
    echo "📦 安装Vercel CLI..."
    npm install -g vercel
fi

# 1. 登录Vercel
echo "🔐 请登录Vercel（如果尚未登录）..."
vercel login

# 2. 拉取环境变量
echo "📥 拉取环境变量..."
if [ -f ".env.production" ]; then
    echo "使用本地.env.production文件..."
else
    echo "⚠️  未找到.env.production文件，请确保已配置环境变量"
fi

# 3. 部署到生产环境
echo "🚀 部署到Vercel生产环境..."
vercel --prod

echo ""
echo "✅ 部署完成！"
echo ""
echo "📋 下一步操作："
echo "1. 访问 https://vercel.com/dashboard 查看项目"
echo "2. 配置数据库（如果尚未配置）"
echo "3. 初始化数据库：npx prisma db push"
echo "4. 访问你的应用并注册管理员账户"
echo ""
echo "📖 详细指南请查看：VERCEL_DEPLOYMENT.md"
