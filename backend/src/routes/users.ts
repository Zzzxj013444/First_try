import { Router } from 'express';
import db, { generateId } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';

const router = Router();
router.use(auth);

// 更新个人资料
router.put('/profile', async (req: AuthRequest, res) => {
  try {
    const { name, currentSkin } = req.body;
    const now = new Date().toISOString();

    db.prepare(`
      UPDATE users
      SET name = ?, current_skin = ?, updated_at = ?
      WHERE id = ?
    `).run(name, currentSkin, now, req.userId);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as any;

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      coins: user.coins,
      unlockedSkins: user.unlocked_skins,
      currentSkin: user.current_skin,
      unlockedBadges: user.unlocked_badges,
      streakDays: user.streak_days,
      streakHistory: user.streak_history,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 订阅升级
router.post('/subscribe', async (req: AuthRequest, res) => {
  try {
    const { tier } = req.body;
    const now = new Date().toISOString();
    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // 更新用户角色
    db.prepare(`
      UPDATE users
      SET role = ?, updated_at = ?
      WHERE id = ?
    `).run(tier, now, req.userId);

    // 创建订阅记录
    const subId = generateId();
    db.prepare(`
      INSERT INTO subscriptions (id, user_id, tier, start_date, end_date, auto_renew, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(subId, req.userId, tier, now, endDate, 0, now);

    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as any;

    res.json({
      message: '订阅成功',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        coins: user.coins,
        unlockedSkins: user.unlocked_skins,
        currentSkin: user.current_skin,
        unlockedBadges: user.unlocked_badges,
        streakDays: user.streak_days,
        streakHistory: user.streak_history,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
