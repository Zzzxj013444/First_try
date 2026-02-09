# 数据库初始化指南

## Supabase 数据库配置

### 第一步：创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com)
2. 注册/登录账户
3. 点击 "New Project" 创建新项目
4. 填写项目信息：
   - Name: `todo-system`
   - Database Password: 设置强密码并妥善保存
   - Region: 选择离你最近的区域
5. 等待项目创建完成（通常需要1-2分钟）

### 第二步：获取数据库凭证

1. 进入项目 Dashboard
2. 点击左侧菜单 "Settings" → "API"
3. 复制以下信息到 `backend/.env` 文件：
   ```
   Project URL: https://xxx.supabase.co
   anon public key: eyJhbGc...
   service_role key: eyJhbGc...
   ```

4. 编辑 `backend/.env` 文件：
   ```bash
   SUPABASE_URL=https://xxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGc...
   SUPABASE_SERVICE_KEY=eyJhbGc...
   JWT_SECRET=your_jwt_secret_key_here
   ```

### 第三步：执行数据库初始化脚本

1. 在 Supabase Dashboard 中，点击左侧菜单 "SQL Editor"
2. 点击 "New query"
3. 打开项目根目录的 `database/schema.sql` 文件
4. 复制全部 SQL 代码
5. 粘贴到 SQL Editor 中
6. 点击右下角的 "RUN" 按钮执行

### 第四步：创建测试账户

1. 打开终端，进入 backend 目录：
   ```bash
   cd backend
   ```

2. 运行数据库种子脚本：
   ```bash
   npm run db:seed
   ```

3. 脚本执行成功后会显示创建的测试账户信息：
   ```
   ✓ 用户 user_basic@test.com 创建成功
   ✓ 用户 user_premium1@test.com 创建成功
   ✓ 用户 user_premium2@test.com 创建成功
   ```

### 第五步：验证数据库

1. 在 Supabase Dashboard 中，点击左侧菜单 "Table Editor"
2. 你应该能看到以下表：
   - users（包含3个测试用户）
   - tasks（空表）
   - tags（空表）
   - subscriptions（空表）
   - coin_transactions（空表）
   - system_logs（空表）

3. 点击 users 表，查看测试用户数据是否正确

## 测试账户信息

| 账户类型 | 邮箱 | 密码 | 权限级别 |
|---------|------|------|---------|
| 普通用户 | user_basic@test.com | Test1234 | basic |
| 初级Premium | user_premium1@test.com | Test1234 | premium1 |
| 高级Premium | user_premium2@test.com | Test1234 | premium2 |

## 常见问题

### Q: 执行 SQL 脚本时报错怎么办？

A: 请检查：
1. 是否完整复制了 schema.sql 的全部内容
2. 确保在 Supabase SQL Editor 中执行
3. 查看错误信息，根据提示修正

### Q: Seed 脚本执行失败怎么办？

A: 请检查：
1. `backend/.env` 文件中的 Supabase 配置是否正确
2. 网络连接是否正常
3. Supabase 项目是否已成功创建

### Q: 如何重置数据库？

A: 执行以下步骤：
1. 在 Supabase SQL Editor 中执行：
   ```sql
   DROP TABLE IF EXISTS system_logs;
   DROP TABLE IF EXISTS coin_transactions;
   DROP TABLE IF EXISTS subscriptions;
   DROP TABLE IF EXISTS tags;
   DROP TABLE IF EXISTS tasks;
   DROP TABLE IF EXISTS users;
   ```
2. 重新执行 schema.sql
3. 重新运行 npm run db:seed

### Q: 如何查看数据库日志？

A: 在 Supabase Dashboard 中：
1. 点击左侧菜单 "Logs"
2. 选择 "Database logs" 查看数据库操作日志

## 数据库表结构说明

### users 表
存储用户基本信息和会员等级
- `role`: 用户角色
- `coins`: 金币余额
- `unlocked_skins`: 已解锁的主题皮肤
- `current_skin`: 当前使用的主题
- `unlocked_badges`: 已解锁的徽章
- `streak_days`: 当前连胜天数
- `streak_history`: 历史连胜记录

### tasks 表
存储待办事项
- `priority`: 任务优先级
- `status`: 任务状态
- `tags`: 标签数组
- `deadline`: 截止时间
- `completed_at`: 完成时间

### tags 表
存储用户自定义标签
- `color`: 标签颜色
- `icon`: 标签图标

### subscriptions 表
存储用户订阅记录
- `tier`: 订阅等级
- `auto_renew`: 是否自动续费

### coin_transactions 表
存储金币交易记录
- `type`: 交易类型（earned/spent）
- `amount`: 交易金额
- `description`: 交易描述

### system_logs 表
存储系统操作日志
- `action`: 操作类型
- `details`: 详细信息（JSON格式）

## 下一步

数据库初始化完成后，你可以：

1. 启动后端服务：
   ```bash
   cd backend
   npm run dev
   ```

2. 启动前端服务：
   ```bash
   cd todo-system
   npm run dev
   ```

3. 访问 http://localhost:5173 开始使用

祝你使用愉快！
