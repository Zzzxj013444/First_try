import { Task, User, Priority } from '../types';
import { COIN_REWARDS } from '../constants';
import dayjs from 'dayjs';

// 计算任务完成获得金币
export const calculateTaskCoins = (
  task: Task,
  completedAt: Date = new Date()
): number => {
  // 基础奖励
  let baseCoins = COIN_REWARDS.base[task.priority];
  
  // 计算完成时间
  const deadline = dayjs(task.deadline);
  const completed = dayjs(completedAt);
  const daysDiff = deadline.diff(completed, 'day');
  
  // 时间加成
  if (daysDiff > 0) {
    // 提前完成，额外+50%
    baseCoins = Math.floor(baseCoins * (1 + COIN_REWARDS.timeBonus.early));
  } else if (daysDiff === 0) {
    // 按时完成，基础金币
    baseCoins = baseCoins;
  } else {
    // 逾期完成，-30%
    baseCoins = Math.floor(baseCoins * (1 + COIN_REWARDS.timeBonus.overdue));
  }
  
  return Math.max(0, baseCoins); // 确保金币不为负数
};

// 计算连胜奖励（方案A：线性递增）
export const calculateStreakReward = (streakCycle: number): number => {
  // streakCycle: 连胜周期数（第1个周期为1，第2个周期为2，以此类推）
  return COIN_REWARDS.streak.base + (streakCycle - 1) * COIN_REWARDS.streak.increment;
};

// 检查是否连胜（连续完成5天）
export const checkStreak = (tasks: Task[], today: Date = new Date()): boolean => {
  const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt);
  
  if (completedTasks.length < 5) return false;
  
  // 获取最近5天的日期
  const last5Days: string[] = [];
  for (let i = 0; i < 5; i++) {
    const date = dayjs(today).subtract(i, 'day');
    last5Days.push(date.format('YYYY-MM-DD'));
  }
  
  // 检查最近5天是否每天至少完成一个任务
  for (const day of last5Days) {
    const hasCompletedTask = completedTasks.some(t => 
      dayjs(t.completedAt).format('YYYY-MM-DD') === day
    );
    if (!hasCompletedTask) return false;
  }
  
  return true;
};

// 计算当前连胜天数
export const calculateStreakDays = (tasks: Task[]): number => {
  const completedTasks = tasks
    .filter(t => t.status === 'completed' && t.completedAt)
    .sort((a, b) => dayjs(b.completedAt).unix() - dayjs(a.completedAt).unix());
  
  if (completedTasks.length === 0) return 0;
  
  let streakDays = 0;
  let currentDate = dayjs();
  
  while (true) {
    const dateStr = currentDate.format('YYYY-MM-DD');
    const hasTaskOnDay = completedTasks.some(t => 
      dayjs(t.completedAt).format('YYYY-MM-DD') === dateStr
    );
    
    if (hasTaskOnDay) {
      streakDays++;
      currentDate = currentDate.subtract(1, 'day');
    } else {
      break;
    }
  }
  
  return streakDays;
};

// 鼓励语句
export const getRandomEncouragement = (): string => {
  const messages = [
    '太棒了！你完成了一个任务！继续加油！',
    '干得好！每一步都是进步！',
    '优秀的表现！你做得很好！',
    '继续保持！成功就在眼前！',
    '你真棒！这个任务完成得很出色！',
    '太厉害了！你的努力值得称赞！',
    '做得好！你离目标越来越近了！',
    '真棒！你的坚持一定会得到回报！',
    '优秀！你的执行力令人钦佩！',
    '太出色了！今天也是充满收获的一天！',
  ];
  
  return messages[Math.floor(Math.random() * messages.length)];
};
