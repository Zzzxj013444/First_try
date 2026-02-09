import { Router } from 'express';
import db, { generateId } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';

const router = Router();
router.use(auth);

// 获取标签列表
router.get('/', async (req: AuthRequest, res) => {
  try {
    const tags = db.prepare('SELECT * FROM tags WHERE user_id = ? ORDER BY created_at DESC').all(req.userId) as any[];

    res.json(tags.map(tag => ({
      id: tag.id,
      userId: tag.user_id,
      name: tag.name,
      color: tag.color,
      icon: tag.icon,
      createdAt: tag.created_at,
    })));
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 创建标签
router.post('/', async (req: AuthRequest, res) => {
  try {
    const { name, color, icon } = req.body;
    const now = new Date().toISOString();

    const tagId = generateId();
    db.prepare(`
      INSERT INTO tags (id, user_id, name, color, icon, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(tagId, req.userId, name, color || '#0052D9', icon || '🏷️', now);

    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(tagId) as any;

    res.status(201).json({
      id: tag.id,
      userId: tag.user_id,
      name: tag.name,
      color: tag.color,
      icon: tag.icon,
      createdAt: tag.created_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 更新标签
router.put('/:id', async (req: AuthRequest, res) => {
  try {
    const { name, color, icon } = req.body;

    db.prepare(`
      UPDATE tags
      SET name = ?, color = ?, icon = ?
      WHERE id = ? AND user_id = ?
    `).run(name, color, icon, req.params.id, req.userId);

    const tag = db.prepare('SELECT * FROM tags WHERE id = ?').get(req.params.id) as any;

    if (!tag) {
      return res.status(404).json({ message: '标签不存在' });
    }

    res.json({
      id: tag.id,
      userId: tag.user_id,
      name: tag.name,
      color: tag.color,
      icon: tag.icon,
      createdAt: tag.created_at,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 删除标签
router.delete('/:id', async (req: AuthRequest, res) => {
  try {
    db.prepare('DELETE FROM tags WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
    res.json({ message: '标签已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
