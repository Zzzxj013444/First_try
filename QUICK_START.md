# 快速开始指南

## 前置准备

在开始之前，请确保你已经准备好了：

1. ✅ Node.js 18+ 已安装
2. ✅ npm 或 yarn 包管理器
3. ✅ Supabase 账户（免费）

## 5分钟快速启动

### 1. 创建 Supabase 项目（2分钟）

1. 访问 https://supabase.com 并登录
2. 点击 "New Project"
3. 填写项目信息并创建
4. 等待项目创建完成

### 2. 配置数据库（2分钟）

1. 进入 Supabase SQL Editor
2. 复制 `database/schema.sql` 的内容
3. 粘贴到 SQL Editor 并执行

### 3. 配置环境变量（30秒）

1. 复制 `backend/.env.example` 到 `backend/.env`
2. 从 Supabase Dashboard 的 Settings → API 获取以下信息：
   - Project URL
   - anon public key
   - service_role key
3. 填入 `backend/.env`：
   ```bash
   SUPABASE_URL=你的Project URL
   SUPABASE_ANON_KEY=你的anon key
   SUPABASE_SERVICE_KEY=你的service_role key
   JWT_SECRET=任意字符串
   ```

### 4. 创建测试账户（30秒）

```bash
cd backend
npm install  # 首次运行需要
npm run db:seed
```

### 5. 启动应用（1分钟）

**方式一：使用启动脚本（推荐）**

Linux/Mac:
```bash
chmod +x start.sh
./start.sh
```

Windows:
```bash
start.bat
```

**方式二：手动启动**

```bash
# 终端1 - 启动后端
cd backend
npm install
npm run dev

# 终端2 - 启动前端
cd todo-system
npm install
npm run dev
```

### 6. 访问应用

打开浏览器访问：http://localhost:5173

## 测试账户

| 账户类型 | 邮箱 | 密码 | 功能 |
|---------|------|------|------|
| 普通用户 | user_basic@test.com | Test1234 | 基础功能 |
| Premium1 | user_premium1@test.com | Test1234 | +标签、优先级 |
| Premium2 | user_premium2@test.com | Test1234 | +成就、主题 |

## 验证安装

访问以下URL验证服务是否正常运行：

- ✅ 前端: http://localhost:5173
- ✅ 后端: http://localhost:3001/health
- ✅ Supabase Dashboard: 查看数据表

## 遇到问题？

### 常见错误及解决方案

**错误：`module not found`**
```bash
# 在对应目录下运行
npm install
```

**错误：`Connection refused`**
```bash
# 检查后端是否启动
# 检查端口3001是否被占用
```

**错误：`Invalid API Key`**
```bash
# 检查backend/.env中的Supabase配置是否正确
```

**错误：`Table not found`**
```bash
# 确保已在Supabase SQL Editor中执行了schema.sql
```

## 下一步

- 📖 查看 [README.md](./README.md) 了解详细功能
- 📖 查看 [DATABASE_SETUP.md](./DATABASE_SETUP.md) 了解数据库配置
- 🚀 开始使用待办事项管理系统！

## 技术支持

如遇到问题：
1. 查看终端错误信息
2. 检查 Supabase 日志
3. 查看 README.md 的故障排除部分

祝使用愉快！ 🎉
