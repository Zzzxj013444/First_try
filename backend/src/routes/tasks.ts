import { Router } from 'express';
import { supabase } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';
import { calculateCoins, checkStreak } from '../utils/coins';

const router = Router();
router.use(auth);

// 获取任务列表
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { priority, status, search } = req.query;

    let query = supabase
      .from('tasks')
      .select('*')
      .eq('user_id', req.userId);

    if (priority) {
      query = query.eq('priority', priority);
    }
    if (status) {
      query = query.eq('status', status);
    }
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    const { data: tasks, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;

    res.json(tasks.map(task => ({
      id: task.id,
      userId: task.user_id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline,
      tags: task.tags || [],
      createdAt: task.created_at,
      updatedAt: task.updated_at,
      completedAt: task.completed_at,
    })));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 创建任务
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { title, description, priority, deadline, tags } = req.body;

    const { data: task, error } = await supabase
      .from('tasks')
      .insert({
        user_id: req.userId,
        title,
        description: description || '',
        priority: priority || 'medium',
        status: 'pending',
        deadline: new Date(deadline).toISOString(),
        tags: tags || [],
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      id: task.id,
      userId: task.user_id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline,
      tags: task.tags || [],
      createdAt: task.created_at,
      updatedAt: task.updated_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 更新任务
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { title, description, priority, deadline, tags, status } = req.body;

    const { data: task, error } = await supabase
      .from('tasks')
      .update({
        title,
        description: description,
        priority,
        deadline: deadline ? new Date(deadline).toISOString() : undefined,
        tags,
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      id: task.id,
      userId: task.user_id,
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      deadline: task.deadline,
      tags: task.tags || [],
      createdAt: task.created_at,
      updatedAt: task.updated_at,
      completedAt: task.completed_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 删除任务
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    const { error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({ message: '任务已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 完成任务
router.post('/:id/complete', async (req: AuthRequest, res) => {
  try {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.params.id)
      .eq('user_id', req.userId)
      .eq('status', 'pending')
      .select()
      .single();

    if (taskError || !task) {
      return res.status(404).json({ message: '任务不存在或已完成' });
    }

    // 计算金币奖励
    const coinsEarned = calculateCoins(task);
    
    // 检查连胜
    const isStreak = await checkStreak(req.userId);
    
    // 更新用户金币
    const newCoins = user.coins + coinsEarned;
    const newStreakDays = isStreak ? user.streak_days + 1 : user.streak_days;
    
    await supabase
      .from('users')
      .update({
        coins: newCoins,
        streak_days: newStreakDays,
        streak_history: [...(user.streak_history || []), newStreakDays],
      })
      .eq('id', req.userId);

    res.json({
      message: '任务已完成',
      coinsEarned,
      isStreak,
      task: {
        id: task.id,
        userId: task.user_id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        deadline: task.deadline,
        tags: task.tags || [],
        createdAt: task.created_at,
        updatedAt: task.updated_at,
        completedAt: task.completed_at,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 批量完成任务
router.post('/batch-complete', async (req: AuthRequest, res) => {
  try {
    const { ids } = req.body;

    const { data: tasks } = await supabase
      .from('tasks')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .in('id', ids)
      .eq('user_id', req.userId)
      .select();

    res.json({ message: `已完成 ${tasks?.length || 0} 个任务` });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
