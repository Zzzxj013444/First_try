import { ThemeSkin, Badge, Subscription } from '../types';

// 主题皮肤配置
export const THEME_SKINS: ThemeSkin[] = [
  {
    id: 'simple-white',
    name: '简约白',
    price: 100,
    preview: '简洁干净的白色主题',
    colors: {
      primary: '#0052D9',
      secondary: '#E7E8EA',
      background: '#FFFFFF',
      text: '#000000',
    },
  },
  {
    id: 'deep-blue',
    name: '深邃蓝',
    price: 300,
    preview: '专业的深蓝色商务主题',
    colors: {
      primary: '#1E88E5',
      secondary: '#2196F3',
      background: '#0D47A1',
      text: '#FFFFFF',
    },
  },
  {
    id: 'forest-green',
    name: '森林绿',
    price: 500,
    preview: '清新的绿色护眼主题',
    colors: {
      primary: '#4CAF50',
      secondary: '#8BC34A',
      background: '#1B5E20',
      text: '#FFFFFF',
    },
  },
  {
    id: 'violet',
    name: '紫罗兰',
    price: 800,
    preview: '优雅的紫色梦幻主题',
    colors: {
      primary: '#9C27B0',
      secondary: '#BA68C8',
      background: '#4A148C',
      text: '#FFFFFF',
    },
  },
  {
    id: 'dark-night',
    name: '暗夜黑',
    price: 1200,
    preview: '高级的黑色科技主题',
    colors: {
      primary: '#6200EA',
      secondary: '#7C4DFF',
      background: '#000000',
      text: '#FFFFFF',
    },
  },
];

// 徽章配置
export const BADGES: Badge[] = [
  {
    id: 'beginner',
    name: '初学者徽章',
    description: '完成第1个任务',
    icon: '🎯',
    price: 0,
  },
  {
    id: 'diligent',
    name: '勤奋徽章',
    description: '完成累计10个任务',
    icon: '⭐',
    price: 50,
  },
  {
    id: 'efficiency-master',
    name: '效率大师',
    description: '一周内完成20个任务',
    icon: '🚀',
    price: 100,
  },
  {
    id: 'streak-newbie',
    name: '连胜新星',
    description: '首次达成5天连胜',
    icon: '🔥',
    price: 200,
  },
  {
    id: 'time-manager',
    name: '时间管理师',
    description: '连续2个周期5天连胜',
    icon: '⏰',
    price: 300,
  },
  {
    id: 'priority-master',
    name: '优先级掌控者',
    description: '完成50个高优先级任务',
    icon: '👑',
    price: 400,
  },
  {
    id: 'achievement-expert',
    name: '成就专家',
    description: '获得5个徽章后解锁',
    icon: '🏆',
    price: 500,
  },
];

// 订阅套餐配置
export const SUBSCRIPTIONS: Subscription[] = [
  {
    tier: 'basic',
    name: '普通用户',
    price: 0,
    features: [
      '基本任务管理：创建、编辑、删除待办事项',
      'DDL提醒功能',
      '查看个人任务统计概览',
    ],
  },
  {
    tier: 'premium1',
    name: '初级Premium',
    price: 29,
    features: [
      '包含普通用户所有功能',
      '增强分类：为任务添加标签进行分类管理',
      '优先级管理：设置任务优先级（高/中/低），并按优先级展示',
      '高级筛选：按标签、优先级、时间等多维度筛选任务',
      '任务统计报表：周/月完成情况可视化图表',
    ],
  },
  {
    tier: 'premium2',
    name: '高级Premium',
    price: 59,
    features: [
      '包含初级Premium用户所有功能',
      '成就与激励系统：任务完成奖励、连胜奖励、语言激励、成就徽章',
      '个性化定制：系统主题皮肤、自定义标签颜色和图标、个性化任务展示布局',
      '数据洞察：任务完成效率分析、工作时间分布热力图、生产力趋势预测',
    ],
  },
];

// 金币奖励配置
export const COIN_REWARDS = {
  // 基础奖励（根据优先级）
  base: {
    high: 50,
    medium: 30,
    low: 10,
  },
  // 时间加成
  timeBonus: {
    early: 0.5, // 提前完成额外+50%
    onTime: 0, // 按时完成基础金币
    overdue: -0.3, // 逾期完成-30%
  },
  // 连胜奖励（方案A：线性递增）
  streak: {
    base: 200,
    increment: 100, // 每个周期递增100金币
  },
};

// 优先级颜色映射
export const PRIORITY_COLORS = {
  high: '#F5222D',
  medium: '#FA8C16',
  low: '#52C41A',
};

// 优先级标签
export const PRIORITY_LABELS = {
  high: '高',
  medium: '中',
  low: '低',
};

// 鼓励语句
export const ENCOURAGEMENT_MESSAGES = [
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
