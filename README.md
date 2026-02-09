# 智能待办事项管理系统

一个功能完整的待办事项管理系统，支持多层级用户权限、任务管理、成就系统和个性化定制。

> **[📖 从这里开始 (START_HERE.md)](./START_HERE.md)** - 新手入门指南

## 📚 文档导航

| 文档 | 说明 | 何时阅读 |
|------|------|---------|
| [START_HERE.md](./START_HERE.md) ⭐ | 入门指南 | 首次使用 |
| [QUICK_START.md](./QUICK_START.md) ⭐ | 快速启动 | 5分钟启动 |
| [DATABASE_SETUP.md](./DATABASE_SETUP.md) | 数据库配置 | 配置数据库 |
| [COMPLETION_REPORT.md](./COMPLETION_REPORT.md) | 完成报告 | 查看功能清单 |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | 功能总结 | 了解详细信息 |
| 本文档 | 完整文档 | 深入了解项目 |

## 功能特性

### 核心功能
- ✅ 创建、编辑、删除待办事项
- ✅ DDL截止时间提醒
- ✅ 任务标签系统（Premium用户）
- ✅ 优先级管理（Premium用户）
- ✅ 任务完成状态追踪

### 智能仪表板
- 📊 智能分区展示（紧急/今日/本周/未来）
- 📈 任务完成进度统计
- 📉 可视化图表展示

### 会员体系
- 👤 普通用户：基础任务管理
- 💎 初级Premium：标签管理、优先级设置、高级筛选
- 🏆 高级Premium：成就系统、金币奖励、主题商店

### 成就系统
- 🎯 任务完成金币奖励
- 🔥 连胜奖励机制
- 🏅 成就徽章收集
- 🎨 主题皮肤兑换

## 技术栈

### 前端
- React 18 + TypeScript
- TDesign UI 组件库
- React Router
- TailwindCSS
- Axios

### 后端
- Node.js + Express
- TypeScript
- JWT 认证
- Supabase 数据库
- Nodemailer（邮件提醒）

## 快速开始

### 前置要求
- Node.js 18+
- npm 或 yarn
- Supabase 账户

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd todo-system
```

2. **安装前端依赖**
```bash
cd todo-system
npm install
```

3. **安装后端依赖**
```bash
cd ../backend
npm install
```

4. **配置环境变量**

在 `backend` 目录下创建 `.env` 文件：
```bash
cp .env.example .env
```

编辑 `.env` 文件，填入你的配置：
```env
PORT=3001
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Supabase配置
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_KEY=your_supabase_service_key
```

5. **初始化数据库**

在 Supabase SQL Editor 中执行以下SQL创建表：

```sql
-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'basic',
  coins INTEGER DEFAULT 0,
  unlocked_skins TEXT[] DEFAULT ARRAY['simple-white']::TEXT[],
  current_skin VARCHAR(255) DEFAULT 'simple-white',
  unlocked_badges TEXT[] DEFAULT ARRAY['beginner']::TEXT[],
  streak_days INTEGER DEFAULT 0,
  streak_history INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 创建任务表
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  priority VARCHAR(50) DEFAULT 'medium',
  status VARCHAR(50) DEFAULT 'pending',
  deadline TIMESTAMP NOT NULL,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
```

6. **初始化测试账户**
```bash
npm run db:seed
```

7. **启动后端服务**
```bash
npm run dev
```

8. **启动前端服务**
```bash
cd ../todo-system
npm run dev
```

9. **访问应用**
打开浏览器访问 `http://localhost:5173`

## 测试账户

系统已预置三个测试账户：

| 账户类型 | 邮箱 | 密码 | 权限 |
|---------|------|------|------|
| 普通用户 | user_basic@test.com | Test1234 | 基础功能 |
| 初级Premium | user_premium1@test.com | Test1234 | 标签管理、优先级 |
| 高级Premium | user_premium2@test.com | Test1234 | 成就系统、主题商店 |

## 项目结构

```
todo-system/
├── todo-system/              # 前端项目
│   ├── src/
│   │   ├── components/      # 组件
│   │   ├── pages/           # 页面
│   │   ├── types/           # 类型定义
│   │   ├── utils/           # 工具函数
│   │   ├── api/             # API封装
│   │   └── constants/       # 常量
│   └── package.json
│
└── backend/                 # 后端项目
    ├── src/
    │   ├── config/          # 配置
    │   ├── routes/          # 路由
    │   ├── middleware/      # 中间件
    │   ├── utils/           # 工具
    │   └── database/        # 数据库
    └── package.json
```

## API文档

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 任务接口

- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务
- `POST /api/tasks/:id/complete` - 完成任务
- `POST /api/tasks/batch-complete` - 批量完成任务

## 奖励机制

### 金币计算规则
- **基础奖励**：根据任务优先级
  - 高优先级：50金币
  - 中优先级：30金币
  - 低优先级：10金币

- **时间加成**：
  - 提前完成（DDL前1天以上）：额外 +50%
  - 按时完成：基础金币
  - 逾期完成：-30%

### 连胜奖励
- 连续5天完成任务：获得连胜奖励
- 每个连胜周期递增 100金币

### 主题皮肤
| 主题 | 价格 |
|------|------|
| 简约白 | 100金币 |
| 深邃蓝 | 300金币 |
| 森林绿 | 500金币 |
| 紫罗兰 | 800金币 |
| 暗夜黑 | 1200金币 |

## 许可证

MIT License

## 联系方式

如有问题，请提交 Issue 或 Pull Request。
