export type UserRole = 'basic' | 'premium1' | 'premium2';
export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';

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
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  deadline: Date;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  icon: string;
  createdAt: Date;
}

export interface Achievement {
  id: string;
  userId: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: Date;
}

export interface Subscription {
  userId: string;
  tier: UserRole;
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
}

export interface CoinTransaction {
  id: string;
  userId: string;
  type: 'earned' | 'spent';
  amount: number;
  description: string;
  createdAt: Date;
}
