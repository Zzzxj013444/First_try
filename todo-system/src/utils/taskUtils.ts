import { Task, Priority, TimePartition, TaskStatistics } from '../types';
import dayjs from 'dayjs';

// 按优先级排序任务
export const sortByPriority = (tasks: Task[]): Task[] => {
  const priorityOrder: Priority[] = ['high', 'medium', 'low'];
  return [...tasks].sort((a, b) => {
    return priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority);
  });
};

// 按截止时间排序任务
export const sortByDeadline = (tasks: Task[]): Task[] => {
  return [...tasks].sort((a, b) => {
    return dayjs(a.deadline).unix() - dayjs(b.deadline).unix();
  });
};

// 筛选任务
export const filterTasks = (
  tasks: Task[],
  filters: {
    priority?: Priority;
    tag?: string;
    status?: 'pending' | 'completed';
    search?: string;
  }
): Task[] => {
  return tasks.filter(task => {
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.tag && !task.tags.includes(filters.tag)) return false;
    if (filters.status && task.status !== filters.status) return false;
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const titleMatch = task.title.toLowerCase().includes(searchLower);
      const descMatch = task.description.toLowerCase().includes(searchLower);
      if (!titleMatch && !descMatch) return false;
    }
    return true;
  });
};

// 按时间分区任务
export const partitionTasksByTime = (tasks: Task[]): TimePartition[] => {
  const now = dayjs();
  const todayEnd = now.endOf('day');
  const thisWeekEnd = now.endOf('week');
  const nextWeekEnd = now.add(1, 'week').endOf('week');

  const urgent: Task[] = [];
  const today: Task[] = [];
  const thisWeek: Task[] = [];
  const future: Task[] = [];

  tasks.forEach(task => {
    const deadline = dayjs(task.deadline);
    
    if (deadline.isBefore(now)) {
      urgent.push(task);
    } else if (deadline.isSame(todayEnd, 'day')) {
      today.push(task);
    } else if (deadline.isBefore(thisWeekEnd)) {
      thisWeek.push(task);
    } else {
      future.push(task);
    }
  });

  return [
    { name: '紧急', tasks: urgent, count: urgent.length },
    { name: '今日', tasks: today, count: today.length },
    { name: '本周', tasks: thisWeek, count: thisWeek.length },
    { name: '未来', tasks: future, count: future.length },
  ];
};

// 计算任务统计
export const calculateTaskStatistics = (tasks: Task[]): TaskStatistics => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = total - completed;

  const byPriority = {
    high: tasks.filter(t => t.priority === 'high').length,
    medium: tasks.filter(t => t.priority === 'medium').length,
    low: tasks.filter(t => t.priority === 'low').length,
  };

  const byTag: Record<string, number> = {};
  tasks.forEach(task => {
    task.tags.forEach(tag => {
      byTag[tag] = (byTag[tag] || 0) + 1;
    });
  });

  const now = dayjs();
  const thisWeek = tasks.filter(t => dayjs(t.completedAt).isAfter(now.startOf('week'))).length;
  const thisMonth = tasks.filter(t => dayjs(t.completedAt).isAfter(now.startOf('month'))).length;

  return {
    total,
    completed,
    pending,
    byPriority,
    byTag,
    thisWeek,
    thisMonth,
  };
};

// 导出任务为CSV
export const exportTasksToCSV = (tasks: Task[]): string => {
  const headers = ['ID', '标题', '描述', '优先级', '状态', '截止时间', '标签', '创建时间'];
  
  const rows = tasks.map(task => [
    task.id,
    task.title,
    task.description,
    task.priority,
    task.status,
    dayjs(task.deadline).format('YYYY-MM-DD HH:mm:ss'),
    task.tags.join(';'),
    dayjs(task.createdAt).format('YYYY-MM-DD HH:mm:ss'),
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  return csvContent;
};

// 导入CSV为任务
export const importTasksFromCSV = (csvContent: string): Omit<Task, 'id' | 'userId' | 'createdAt' | 'updatedAt'>[] => {
  const lines = csvContent.split('\n');
  const headers = lines[0].split(',');
  
  const tasks = [];
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length === headers.length) {
      tasks.push({
        title: values[1].replace(/"/g, ''),
        description: values[2].replace(/"/g, ''),
        priority: values[3].replace(/"/g, '') as Priority,
        status: values[4].replace(/"/g, '') as 'pending' | 'completed',
        deadline: values[5].replace(/"/g, ''),
        tags: values[6].replace(/"/g, '').split(';').filter(t => t),
      });
    }
  }
  
  return tasks;
};
