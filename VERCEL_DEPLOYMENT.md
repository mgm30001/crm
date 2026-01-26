# Vercel部署指南

## 快速开始

### 步骤1：连接GitHub仓库

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "Add New Project"
3. 选择 "Import Git Repository"
4. 选择仓库：`mgm30001/crm`
5. 点击 "Import"

### 步骤2：配置项目

在项目设置页面配置：

- **Framework Preset**: `Next.js` (自动检测)
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 步骤3：配置环境变量

在Vercel项目设置中添加以下环境变量（必需）：

#### 必需变量
```
DATABASE_URL="postgresql://用户名:密码@主机:5432/数据库名?schema=public"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_EXPIRES_IN="7d"
NEXT_PUBLIC_APP_URL="https://你的项目名.vercel.app"
NEXT_PUBLIC_APP_NAME="装修CRM系统"
```

#### 可选变量
```
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-email-password"
SMTP_FROM="noreply@yourdomain.com"
REDIS_URL="redis://localhost:6379"
```

### 步骤4：部署数据库

**推荐方案：使用Supabase（免费PostgreSQL）**

1. 访问 [Supabase](https://supabase.com) 注册账号
2. 创建新项目
3. 在项目设置中找到 "Connection String"
4. 复制连接字符串，替换 `DATABASE_URL`

**其他数据库选项：**
- [Neon](https://neon.tech) - 免费10GB
- [Railway](https://railway.app) - 免费1GB
- [Vercel Postgres](https://vercel.com/storage/postgres) - 集成最佳

### 步骤5：初始化数据库

在Vercel Console中运行：

```bash
# 使用Vercel CLI（可选）
npx vercel env pull .env.production.local

# 初始化数据库
npx prisma db push
npx prisma migrate deploy
```

### 步骤6：部署完成

- 访问 `https://你的项目名.vercel.app`
- 注册第一个管理员账户
- 开始使用CRM系统

---

## 数据库设置详细步骤

### 使用Supabase

1. **创建Supabase项目**
   - 访问 https://supabase.com
   - 点击 "New Project"
   - 填写项目名称、密码
   - 等待项目创建完成

2. **获取连接字符串**
   - 进入 "Settings" → "Database"
   - 找到 "Connection string"
   - 选择 "URI" 格式
   - 复制完整的连接字符串

3. **配置环境变量**
   - 在Vercel项目设置中添加 `DATABASE_URL`
   - 粘贴Supabase连接字符串
   - 保存并重新部署

4. **初始化数据库**
   ```bash
   # 本地测试连接
   npx prisma db push
   
   # 如果需要运行迁移
   npx prisma migrate deploy
   ```

### 使用Neon

1. **创建Neon项目**
   - 访问 https://neon.tech
   - 创建新项目
   - 设置数据库名称

2. **配置连接**
   - 在项目设置中找到连接信息
   - 更新 `DATABASE_URL` 环境变量

---

## 常见问题

### Q1: 部署后页面显示500错误
**解决方案：**
- 检查 `DATABASE_URL` 是否正确
- 确保数据库已创建并可访问
- 查看Vercel日志获取详细错误信息

### Q2: 数据库连接被拒绝
**解决方案：**
- 检查Supabase/Neon的IP白名单设置
- 确保允许Vercel的IP地址
- 验证用户名和密码

### Q3: 静态资源无法加载
**解决方案：**
- 检查 `NEXT_PUBLIC_APP_URL` 配置
- 确保使用HTTPS
- 清除浏览器缓存

### Q4: 登录后立即退出
**解决方案：**
- 检查 `JWT_SECRET` 是否一致
- 确保应用使用HTTPS
- 验证Cookie设置

### Q5: 如何更新部署
**解决方案：**
```bash
# 本地更新代码
git add .
git commit -m "Update"
git push origin main

# Vercel自动重新部署
# 无需手动操作
```

---

## 性能优化

### 1. 启用Edge Functions
在 `next.config.js` 中配置：
```javascript
module.exports = {
  experimental: {
    serverActions: true,
  },
}
```

### 2. 配置缓存
```javascript
module.exports = {
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
      ],
    },
  ],
}
```

### 3. 优化图片
```javascript
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  },
}
```

---

## 监控和维护

### 1. 查看日志
- 在Vercel Dashboard中查看 "Logs" 标签
- 实时监控应用状态

### 2. 设置告警
- 配置Vercel告警通知
- 监控错误率和性能

### 3. 定期备份
- 使用Supabase/Neon的自动备份
- 手动导出重要数据

---

## 下一步

1. **配置自定义域名**
   - 在Vercel项目设置中添加域名
   - 更新DNS记录

2. **配置SSL证书**
   - Vercel自动提供SSL
   - 无需额外配置

3. **设置环境变量**
   - 根据生产需求调整
   - 启用邮件服务等可选功能

---

## 快速命令

```bash
# 安装Vercel CLI
npm i -g vercel

# 登录Vercel
vercel login

# 拉取环境变量
npx vercel env pull .env.production.local

# 部署到生产环境
vercel --prod

# 查看部署状态
vercel list

# 查看日志
vercel logs
```

---

## 技术支持

如遇到问题：
1. 查看 [Vercel文档](https://vercel.com/docs)
2. 检查项目Issues
3. 确认环境变量配置
4. 验证数据库连接

**部署愉快！** 🎉
