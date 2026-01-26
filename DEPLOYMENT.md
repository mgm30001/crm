# 装修CRM系统部署指南

## 目录
- [部署前准备](#部署前准备)
- [方案一：Vercel部署（推荐）](#方案一-vercel部署推荐)
- [方案二：Docker部署](#方案二-docker部署)
- [方案三：传统VPS部署](#方案三传统vps部署)
- [数据库设置](#数据库设置)
- [环境变量配置](#环境变量配置)
- [常见问题](#常见问题)

---

## 部署前准备

### 1. 代码准备
```bash
# 确保代码是最新的
git pull origin main

# 安装依赖
npm install

# 生成Prisma客户端
npm run db:generate

# 构建测试
npm run build
```

### 2. 检查项目结构
确保以下文件存在：
- `prisma/schema.prisma` - 数据库模型
- `.env` - 环境变量（生产环境）
- `next.config.js` - Next.js配置

---

## 方案一：Vercel部署（推荐）

Vercel是Next.js的官方托管平台，部署简单，自动扩展。

### 步骤1：推送代码到GitHub
```bash
# 初始化Git仓库（如果尚未初始化）
git init
git add .
git commit -m "Initial commit"

# 推送到GitHub
git remote add origin https://github.com/你的用户名/decoration-crm.git
git push -u origin main
```

### 步骤2：创建Vercel项目
1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "Add New Project"
3. 选择 "Import Git Repository"
4. 选择你的GitHub仓库
5. 配置项目设置：
   - Framework Preset: `Next.js`
   - Build Command: `npm run build`
   - Output Directory: `.next`

### 步骤3：配置环境变量
在Vercel项目设置中添加以下环境变量：

```env
# 数据库（使用Vercel Postgres或外部PostgreSQL）
DATABASE_URL="postgresql://用户名:密码@主机:5432/数据库名?schema=public"

# JWT密钥（生成一个强随机字符串）
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_EXPIRES_IN="7d"

# 应用配置
NEXT_PUBLIC_APP_URL="https://你的项目.vercel.app"
NEXT_PUBLIC_APP_NAME="装修CRM系统"

# 可选：邮件服务
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-email-password"
SMTP_FROM="noreply@yourdomain.com"

# 可选：Redis缓存
REDIS_URL="redis://localhost:6379"
```

### 步骤4：部署数据库
**选项A：使用Vercel Postgres（推荐）**
1. 在Vercel Dashboard中点击 "Storage"
2. 创建 "Postgres" 数据库
3. 复制连接字符串到 `DATABASE_URL`

**选项B：使用外部PostgreSQL服务**
- [Supabase](https://supabase.com) - 免费层提供500MB数据库
- [Neon](https://neon.tech) - 免费层提供10GB数据库
- [Railway](https://railway.app) - 免费层提供1GB数据库

### 步骤5：初始化数据库
在Vercel中运行：
```bash
# 使用Vercel CLI
npx vercel env pull .env.production.local
npx prisma db push
npx prisma migrate deploy
```

### 步骤6：部署完成
- 访问 `https://你的项目.vercel.app`
- 注册第一个管理员账户

---

## 方案二：Docker部署

适用于任何支持Docker的平台。

### 1. 创建Dockerfile
```dockerfile
# 使用官方Node.js镜像
FROM node:18-alpine AS base

# 安装依赖
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# 构建应用
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# 运行应用
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### 2. 创建docker-compose.yml
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:postgres@db:5432/crm
      - JWT_SECRET=your-super-secret-jwt-key
      - NEXT_PUBLIC_APP_URL=http://localhost:3000
      - NEXT_PUBLIC_APP_NAME=装修CRM系统
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=crm
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: unless-stopped

volumes:
  postgres_data:
```

### 3. 修改next.config.js
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    domains: ['localhost'],
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Credentials', value: 'true' },
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,DELETE,PATCH,POST,PUT' },
          { key: 'Access-Control-Allow-Headers', value: 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
```

### 4. 部署命令
```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f app

# 初始化数据库
docker-compose exec app npx prisma db push
docker-compose exec app npx prisma migrate deploy
```

### 5. 访问应用
- 访问 `http://localhost:3000`
- 停止服务：`docker-compose down`

---

## 方案三：传统VPS部署

适用于Linux服务器（Ubuntu/Debian/CentOS）。

### 1. 服务器准备
```bash
# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装PM2进程管理器
sudo npm install -g pm2

# 安装PostgreSQL
sudo apt install postgresql postgresql-contrib -y
```

### 2. 配置数据库
```bash
# 切换到postgres用户
sudo -i -u postgres

# 创建数据库和用户
psql
CREATE USER crmuser WITH PASSWORD 'your_secure_password';
CREATE DATABASE crmdb OWNER crmuser;
GRANT ALL PRIVILEGES ON DATABASE crmdb TO crmuser;
\q

# 退出postgres用户
exit
```

### 3. 部署应用
```bash
# 创建应用目录
sudo mkdir -p /var/www/crm
sudo chown $USER:$USER /var/www/crm
cd /var/www/crm

# 克隆代码
git clone https://github.com/你的用户名/decoration-crm.git .
git checkout main

# 安装依赖
npm install

# 创建环境变量文件
cp .env.example .env
nano .env
# 编辑.env文件，填入正确的配置

# 生成Prisma客户端
npm run db:generate

# 构建应用
npm run build

# 启动应用
pm2 start npm --name "crm" -- run start
pm2 startup
pm2 save
```

### 4. 配置Nginx（反向代理）
```bash
# 安装Nginx
sudo apt install nginx -y

# 创建配置文件
sudo nano /etc/nginx/sites-available/crm
```

配置文件内容：
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# 启用配置
sudo ln -s /etc/nginx/sites-available/crm /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 5. 配置SSL证书（Let's Encrypt）
```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx -y

# 获取证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### 6. 初始化数据库
```bash
# 在应用目录执行
cd /var/www/crm
npx prisma db push
npx prisma migrate deploy
```

### 7. 访问应用
- 访问 `http://your-domain.com`
- 或 `https://your-domain.com`（如果配置了SSL）

---

## 数据库设置

### 1. 创建生产环境数据库
确保你的PostgreSQL数据库已创建，并运行以下命令：

```bash
# 生成Prisma客户端
npm run db:generate

# 推送数据库 schema
npm run db:push

# 运行迁移（如果有）
npm run db:migrate deploy

# 可选：填充测试数据
npm run db:seed
```

### 2. 数据库连接字符串格式
```
postgresql://用户名:密码@主机地址:端口/数据库名?schema=public
```

示例：
```
postgresql://crmuser:mypassword123@localhost:5432/crmdb?schema=public
```

---

## 环境变量配置

### 必需变量
```env
# 数据库连接
DATABASE_URL="postgresql://..."

# JWT认证
JWT_SECRET="至少32个字符的随机字符串"
JWT_EXPIRES_IN="7d"

# 应用配置
NEXT_PUBLIC_APP_URL="https://你的应用域名"
NEXT_PUBLIC_APP_NAME="装修CRM系统"
```

### 可选变量
```env
# 邮件服务（用于发送通知）
SMTP_HOST="smtp.example.com"
SMTP_PORT="587"
SMTP_USER="your-email@example.com"
SMTP_PASSWORD="your-email-password"
SMTP_FROM="noreply@yourdomain.com"

# 文件上传
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE="10485760"

# Redis缓存
REDIS_URL="redis://localhost:6379"

# 日志级别
LOG_LEVEL="info"
```

### 生成强JWT密钥
```bash
# 使用OpenSSL
openssl rand -base64 32

# 或使用Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 常见问题

### 1. 部署后页面加载缓慢
- 首次访问会触发构建，延迟较高是正常的
- 建议使用Vercel的Edge Functions加速

### 2. 数据库连接失败
- 检查DATABASE_URL格式是否正确
- 确保数据库服务器允许外部连接
- 检查防火墙设置

### 3. 静态资源无法加载
- 检查NEXT_PUBLIC_APP_URL是否正确配置
- 确保CDN或反向代理正确配置

### 4. 登录后无法保持会话
- 检查JWT_SECRET是否一致
- 确保应用使用HTTPS

### 5. 如何更新部署
```bash
# Git方式
git pull origin main
npm install
npm run build
pm2 restart crm

# Docker方式
docker-compose down
docker-compose up -d --build
```

### 6. 监控和日志
```bash
# 查看PM2日志
pm2 logs crm

# 查看应用状态
pm2 status

# 查看系统资源
htop
```

### 7. 备份数据库
```bash
# PostgreSQL备份
pg_dump -U crmuser -d crmdb > backup_$(date +%Y%m%d).sql

# 恢复备份
psql -U crmuser -d crmdb < backup_20240101.sql
```

---

## 推荐的生产环境配置

### 最小配置要求
- **Vercel**: Pro计划（$20/月）或Enterprise
- **数据库**: Vercel Postgres或Supabase Pro
- **域名**: 自定义域名 + SSL证书

### 性能优化
1. 启用Next.js缓存
2. 使用CDN加速静态资源
3. 配置数据库连接池
4. 启用Gzip压缩

### 安全建议
1. 使用HTTPS强制跳转
2. 定期更新依赖包
3. 启用Web应用防火墙
4. 设置数据库访问IP白名单
5. 使用环境变量管理敏感信息

---

## 快速部署命令汇总

### Vercel一键部署
```bash
# 安装Vercel CLI
npm i -g vercel

# 登录
vercel login

# 部署
vercel --prod
```

### Docker快速启动
```bash
docker-compose up -d --build
```

### PM2生产部署
```bash
npm run build
pm2 restart crm
```

---

## 技术支持

如遇到问题，请：
1. 查看项目Issues
2. 检查应用日志
3. 确认环境变量配置
4. 验证数据库连接

---

**部署愉快！** 🎉
