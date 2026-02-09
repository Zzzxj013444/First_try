-- 智能待办事项管理系统数据库Schema
-- 在Supabase SQL Editor中执行此脚本

-- ============================================
-- 用户表 (users)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'basic' CHECK (role IN ('basic', 'premium1', 'premium2')),
  coins INTEGER DEFAULT 0 CHECK (coins >= 0),
  unlocked_skins TEXT[] DEFAULT ARRAY['simple-white']::TEXT[],
  current_skin VARCHAR(255) DEFAULT 'simple-white',
  unlocked_badges TEXT[] DEFAULT ARRAY['beginner']::TEXT[],
  streak_days INTEGER DEFAULT 0 CHECK (streak_days >= 0),
  streak_history INTEGER[] DEFAULT ARRAY[]::INTEGER[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- ============================================
-- 任务表 (tasks)
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(500) NOT NULL,
  description TEXT,
  priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
  deadline TIMESTAMP NOT NULL,
  tags TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON tasks(deadline);
CREATE INDEX IF NOT EXISTS idx_tasks_tags ON tasks USING GIN(tags);

-- ============================================
-- 标签表 (tags)
-- ============================================
CREATE TABLE IF NOT EXISTS tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  color VARCHAR(50) DEFAULT '#0052D9',
  icon VARCHAR(50) DEFAULT '🏷️',
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT unique_user_tag UNIQUE (user_id, name)
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_tags_user_id ON tags(user_id);

-- ============================================
-- 订阅表 (subscriptions)
-- ============================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier VARCHAR(50) NOT NULL CHECK (tier IN ('basic', 'premium1', 'premium2')),
  start_date TIMESTAMP NOT NULL DEFAULT NOW(),
  end_date TIMESTAMP NOT NULL,
  auto_renew BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);

-- ============================================
-- 金币交易记录表 (coin_transactions)
-- ============================================
CREATE TABLE IF NOT EXISTS coin_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('earned', 'spent')),
  amount INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_coin_transactions_user_id ON coin_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_coin_transactions_created_at ON coin_transactions(created_at);

-- ============================================
-- 系统日志表 (system_logs)
-- ============================================
CREATE TABLE IF NOT EXISTS system_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  details JSONB,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 添加索引
CREATE INDEX IF NOT EXISTS idx_system_logs_user_id ON system_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_system_logs_created_at ON system_logs(created_at);

-- ============================================
-- 启用行级安全策略 (RLS)
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE coin_transactions ENABLE ROW LEVEL SECURITY;

-- 用户表策略
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid()::text = id::text);

-- 任务表策略
CREATE POLICY "Users can view own tasks"
ON tasks FOR SELECT
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create own tasks"
ON tasks FOR INSERT
WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own tasks"
ON tasks FOR UPDATE
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own tasks"
ON tasks FOR DELETE
USING (auth.uid()::text = user_id::text);

-- 标签表策略
CREATE POLICY "Users can view own tags"
ON tags FOR SELECT
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can create own tags"
ON tags FOR INSERT
WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own tags"
ON tags FOR UPDATE
USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own tags"
ON tags FOR DELETE
USING (auth.uid()::text = user_id::text);

-- 订阅表策略
CREATE POLICY "Users can view own subscriptions"
ON subscriptions FOR SELECT
USING (auth.uid()::text = user_id::text);

-- 金币交易策略
CREATE POLICY "Users can view own coin transactions"
ON coin_transactions FOR SELECT
USING (auth.uid()::text = user_id::text);

-- ============================================
-- 创建触发器函数 (自动更新 updated_at)
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为需要的表创建触发器
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- 创建一些有用的视图
-- ============================================

-- 用户任务统计视图
CREATE OR REPLACE VIEW user_task_statistics AS
SELECT
  u.id AS user_id,
  u.name AS user_name,
  u.role,
  COUNT(t.id) AS total_tasks,
  SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed_tasks,
  SUM(CASE WHEN t.status = 'pending' THEN 1 ELSE 0 END) AS pending_tasks,
  SUM(CASE WHEN t.priority = 'high' AND t.status = 'completed' THEN 1 ELSE 0 END) AS high_priority_completed,
  u.coins,
  u.streak_days
FROM users u
LEFT JOIN tasks t ON u.id = t.user_id
GROUP BY u.id, u.name, u.role, u.coins, u.streak_days;

-- ============================================
-- 插入初始数据
-- ============================================

-- 注意：测试账户数据将由 seed.ts 脚本插入
-- 这里只创建必要的表结构和触发器

-- ============================================
-- 完成
-- ============================================

-- 验证表是否创建成功
SELECT 
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('users', 'tasks', 'tags', 'subscriptions', 'coin_transactions', 'system_logs')
ORDER BY table_name, ordinal_position;
