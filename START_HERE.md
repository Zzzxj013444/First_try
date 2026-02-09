# 🚀 智能待办事项管理系统 - 从这里开始

## 📋 文档导航

### 🔥 首次使用？从这里开始
1. **[COMPLETION_REPORT.md](./COMPLETION_REPORT.md)** ⭐ 查看项目完成报告
2. **[QUICK_START.md](./QUICK_START.md)** ⭐ 5分钟快速启动
3. **[SETUP_COMPLETE.md](./SETUP_COMPLETE.md)** ⭐ 设置完成说明

### 📖 详细文档
- **[README.md](./README.md)** - 完整的项目文档
- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - 数据库配置指南
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - 项目功能总结

## 🎯 快速三步启动

```bash
# 1. 配置Supabase（5分钟）
# 创建项目 → 执行database/schema.sql → 配置backend/.env

# 2. 创建测试账户（1分钟）
cd backend && npm install && npm run db:seed

# 3. 启动应用（1分钟）
# 方式一：使用启动脚本
./start.sh        # Linux/Mac
start.bat         # Windows

# 方式二：手动启动
cd backend && npm run dev
cd todo-system && npm run dev

# 4. 访问应用
# 浏览器打开 http://localhost:5173
```

## 🧪 测试账户

| 账户 | 邮箱 | 密码 | 权限 |
|------|------|------|------|
| 普通用户 | user_basic@test.com | Test1234 | basic |
| Premium1 | user_premium1@test.com | Test1234 | premium1 |
| Premium2 | user_premium2@test.com | Test1234 | premium2 |

## ✨ 功能亮点

### 核心功能
- ✅ 用户注册/登录（JWT认证）
- ✅ 任务CRUD操作
- ✅ 任务优先级管理
- ✅ 任务标签系统
- ✅ 批量任务操作

### 智能仪表板
- ✅ 任务统计展示
- ✅ 智能分区（紧急/今日/本周/未来）
- ✅ 完成率可视化

### 会员体系
- ✅ 三级权限（basic/premium1/premium2）
- ✅ 订阅管理

### 成就系统
- ✅ 金币奖励（动态计算）
- ✅ 连胜奖励（线性递增）
- ✅ 7种成就徽章
- ✅ 5种主题皮肤

## 📁 项目结构

```
todo-system/
├── todo-system/          # 前端（React）
├── backend/             # 后端（Express）
├── database/            # 数据库脚本
├── start.sh/start.bat   # 启动脚本
├── START_HERE.md        # 本文件（从这里开始）
├── QUICK_START.md       # 快速启动 ⭐
├── DATABASE_SETUP.md    # 数据库配置
├── README.md            # 完整文档
└── COMPLETION_REPORT.md # 完成报告 ⭐
```

## 🎨 奖励机制

### 金币计算
- **基础奖励**：高(50) / 中(30) / 低(10) 金币
- **时间加成**：提前+50% / 按时基础 / 逾期-30%
- **连胜奖励**：每5天连胜，奖励递增

### 主题皮肤
- 简约白 (100金币)
- 深邃蓝 (300金币)
- 森林绿 (500金币)
- 紫罗兰 (800金币)
- 暗夜黑 (1200金币)

## 🛠️ 技术栈

**前端**
- React 18 + TypeScript
- TDesign UI组件库
- React Router + TailwindCSS

**后端**
- Node.js + Express
- TypeScript + JWT
- Supabase PostgreSQL

## 📞 需要帮助？

### 常见问题
1. **启动失败？**
   - 检查 Node.js 版本（需要18+）
   - 确认已运行 `npm install`
   - 查看终端错误信息

2. **数据库连接失败？**
   - 确认 `backend/.env` 配置正确
   - 检查 Supabase 项目是否正常
   - 验证数据库Schema已执行

3. **登录失败？**
   - 确认已运行 `npm run db:seed`
   - 检查测试账户密码是否正确
   - 查看后端日志

### 获取更多帮助
- 查看 [QUICK_START.md](./QUICK_START.md) 的常见问题部分
- 查看 [DATABASE_SETUP.md](./DATABASE_SETUP.md) 的故障排除部分
- 查看终端错误信息

## 🎊 开始使用

现在，选择你的下一步：

### 🔥 新手用户
→ 阅读 [QUICK_START.md](./QUICK_START.md) 开始5分钟快速启动

### 📖 详细了解
→ 阅读 [COMPLETION_REPORT.md](./COMPLETION_REPORT.md) 查看完整功能列表

### 🗄️ 数据库配置
→ 阅读 [DATABASE_SETUP.md](./DATABASE_SETUP.md) 配置Supabase

### 🚀 直接启动
→ 如果已配置好数据库，直接运行：
```bash
./start.sh        # Linux/Mac
start.bat         # Windows
```

---

**项目状态**: ✅ 已完成，可立即启动
**版本**: v1.0.0
**更新时间**: 2026-01-28

祝你使用愉快！🎉
