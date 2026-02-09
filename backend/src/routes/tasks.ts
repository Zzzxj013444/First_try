import { Router } from 'express';
import db, { generateId } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';
import { calculateCoins, checkStreak } from '../utils/coins';

const router = Router();
router.use(auth);

// 获取任务列表
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { priority, status, search } = req.query;

    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params: any[] = [req.userId];

    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC';

    const tasks = db.prepare(query).all(...params) as any[];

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

    const taskId = generateId();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO tasks (id, user_id, title, description, priority, status, deadline, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(taskId, req.userId, title, description || '', priority || 'medium', 'pending', new Date(deadline).toISOString(), tags || '', now, now);

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);

    res.status(201).json({
      id: (task as any).id,
      userId: (task as any).user_id,
      title: (task as any).title,
      description: (task as any).description,
      priority: (task as any).priority,
      status: (task as any).status,
      deadline: (task as any).deadline,
      tags: (task as any).tags || [],
      createdAt: (task as any).created_at,
      updatedAt: (task as any).updated_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 更新任务
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { title, description, priority, deadline, tags, status } = req.body;
    const now = new Date().toISOString();

    const updateQuery = `
      UPDATE tasks
      SET title = ?, description = ?, priority = ?, deadline = ?, tags = ?, status = ?, updated_at = ?
      WHERE id = ? AND user_id = ?
    `;

    db.prepare(updateQuery).run(
      title,
      description,
      priority,
      deadline ? new Date(deadline).toISOString() : null,
      tags,
      status,
      now,
      req.params.id,
      req.userId
    );

    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(req.params.id);

    if (!task) {
      return res.status(404).json({ message: '任务不存在' });
    }

    res.json({
      id: (task as any).id,
      userId: (task as any).user_id,
      title: (task as any).title,
      description: (task as any).description,
      priority: (task as any).priority,
      status: (task as any).status,
      deadline: (task as any).deadline,
      tags: (task as any).tags || [],
      createdAt: (task as any).created_at,
      updatedAt: (task as any).updated_at,
      completedAt: (task as any).completed_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 删除任务
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
    res.json({ message: '任务已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 完成任务
router.post('/:id/complete', async (req: AuthRequest, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as any;

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ? AND status = ?').get(req.params.id, req.userId, 'pending') as any;

    if (!task) {
      return res.status(404).json({ message: '任务不存在或已完成' });
    }

    const now = new Date().toISOString();

    // 更新任务状态
    db.prepare(`
      UPDATE tasks
      SET status = ?, completed_at = ?, updated_at = ?
      WHERE id = ?
    `).run('completed', now, now, req.params.id);

    // 计算金币奖励
    const coinsEarned = calculateCoins(task);

    // 检查连胜
    const isStreak = await checkStreak(req.userId);

    // 更新用户金币
    const newCoins = user.coins + coinsEarned;
    const newStreakDays = isStreak ? user.streak_days + 1 : user.streak_days;

    db.prepare(`
      UPDATE users
      SET coins = ?, streak_days = ?, streak_history = ?, updated_at = ?
      WHERE id = ?
    `).run(newCoins, newStreakDays, user.streak_history + ',' + newStreakDays, now, req.userId);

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
        status: 'completed',
        deadline: task.deadline,
        tags: task.tags || [],
        createdAt: task.created_at,
        updatedAt: now,
        completedAt: now,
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
    const now = new Date().toISOString();

    if (Array.isArray(ids) && ids.length > 0) {
      const placeholders = ids.map(() => '?').join(',');
      const updateQuery = `
        UPDATE tasks
        SET status = 'completed', completed_at = ?, updated_at = ?
        WHERE id IN (${placeholders}) AND user_id = ? AND status = 'pending'
      `;

      db.prepare(updateQuery).run(now, now, ...ids, req.userId);
    }

    res.json({ message: `批量完成成功` });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
