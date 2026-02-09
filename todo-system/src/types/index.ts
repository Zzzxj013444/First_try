// 用户类型
export type UserRole = 'basic' | 'premium1' | 'premium2';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  coins: number;
  unlockedSkins: string[];
  currentSkin: string;
  unlockedBadges: string[];
  streakDays: number;
  streakHistory: number[];
  createdAt: string;
}

// 优先级类型
export type Priority = 'high' | 'medium' | 'low';

// 任务状态
export type TaskStatus = 'pending' | 'completed';

// 任务类型
export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  deadline: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

// 标签类型
export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  icon: string;
  createdAt: string;
}

// 成就类型
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (user: User, tasks: Task[]) => boolean;
  coins: number;
  unlockedAt?: string;
}

// 主题皮肤类型
export interface ThemeSkin {
  id: string;
  name: string;
  price: number;
  preview: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
  };
}

// 徽章类型
export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: number;
  unlockedAt?: string;
}

// 订阅类型
export type SubscriptionTier = 'basic' | 'premium1' | 'premium2';

export interface Subscription {
  tier: SubscriptionTier;
  name: string;
  price: number;
  features: string[];
}

// 金币记录类型
export type CoinTransactionType = 'earned' | 'spent';

export interface CoinTransaction {
  id: string;
  userId: string;
  type: CoinTransactionType;
  amount: number;
  description: string;
  createdAt: string;
}

// 认证响应
export interface AuthResponse {
  user: User;
  token: string;
}

// 任务统计
export interface TaskStatistics {
  total: number;
  completed: number;
  pending: number;
  byPriority: {
    high: number;
    medium: number;
    low: number;
  };
  byTag: Record<string, number>;
  thisWeek: number;
  thisMonth: number;
}

// 时间分区
export interface TimePartition {
  name: string;
  tasks: Task[];
  count: number;
}
