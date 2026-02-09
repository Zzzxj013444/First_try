import { Task } from '../types';
import { supabase } from '../config/database';

export const calculateCoins = (task: Task): number => {
  // 基础奖励
  const baseRewards = {
    high: 50,
    medium: 30,
    low: 10,
  };

  let coins = baseRewards[task.priority];

  // 时间加成
  const deadline = new Date(task.deadline);
  const now = new Date();
  const daysDiff = Math.floor((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff > 0) {
    // 提前完成，额外+50%
    coins = Math.floor(coins * 1.5);
  } else if (daysDiff < 0) {
    // 逾期完成，-30%
    coins = Math.floor(coins * 0.7);
  }

  return Math.max(0, coins);
};

export const checkStreak = async (userId: string): Promise<boolean> => {
  const { data: tasks } = await supabase
    .from('tasks')
    .select('completed_at')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .order('completed_at', { ascending: false })
    .limit(10);

  if (!tasks || tasks.length < 5) return false;

  const completedDates = tasks.map(t => 
    new Date(t.completed_at).toISOString().split('T')[0]
  );

  // 检查最近5天是否每天有完成记录
  const last5Days: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < 5; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    last5Days.push(date.toISOString().split('T')[0]);
  }

  return last5Days.every(day => completedDates.includes(day));
};
