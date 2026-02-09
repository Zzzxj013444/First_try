import { Router } from 'express';
import { supabase } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';

const router = Router();
router.use(auth);

// 获取标签列表
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { data: tags, error } = await supabase
      .from('tags')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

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

    const { data: tag, error } = await supabase
      .from('tags')
      .insert({
        user_id: req.userId,
        name,
        color: color || '#0052D9',
        icon: icon || '🏷️',
      })
      .select()
      .single();

    if (error) throw error;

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

    const { data: tag, error } = await supabase
      .from('tags')
      .update({
        name,
        color,
        icon,
      })
      .eq('id', req.params.id)
      .eq('user_id', req.userId)
      .select()
      .single();

    if (error) throw error;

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
    const { error } = await supabase
      .from('tags')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.userId);

    if (error) throw error;

    res.json({ message: '标签已删除' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
