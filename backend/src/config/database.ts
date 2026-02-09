import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

// 数据库初始化
export const initializeDatabase = async () => {
  try {
    // 创建用户表
    const { error: usersError } = await supabase.rpc('create_users_table_if_not_exists');
    if (usersError) console.error('创建用户表失败:', usersError);

    // 创建任务表
    const { error: tasksError } = await supabase.rpc('create_tasks_table_if_not_exists');
    if (tasksError) console.error('创建任务表失败:', tasksError);

    console.log('数据库初始化完成');
  } catch (error) {
    console.error('数据库初始化错误:', error);
  }
};
