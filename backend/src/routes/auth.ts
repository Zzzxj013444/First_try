import { Router } from 'express';
import db, { generateId, hashPassword, comparePassword } from '../config/database';
import { generateToken } from '../config/jwt';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// 用户注册
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // 检查邮箱是否已存在
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ message: '该邮箱已被注册' });
    }

    // 加密密码
    const hashedPassword = await hashPassword(password);

    // 创建用户
    const userId = generateId();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO users (id, email, password, name, role, coins, unlocked_skins, current_skin, unlocked_badges, streak_days, streak_history, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, email, hashedPassword, name, 'basic', 0, 'simple-white', 'simple-white', 'beginner', 0, '', now, now);

    // 查询新创建的用户
    const newUser = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);

    // 生成JWT令牌
    const token = generateToken((newUser as any).id, (newUser as any).role);

    res.status(201).json({
      user: {
        id: (newUser as any).id,
        email: (newUser as any).email,
        name: (newUser as any).name,
        role: (newUser as any).role,
        coins: (newUser as any).coins,
        unlockedSkins: (newUser as any).unlocked_skins,
        currentSkin: (newUser as any).current_skin,
        unlockedBadges: (newUser as any).unlocked_badges,
        streakDays: (newUser as any).streak_days,
        streakHistory: (newUser as any).streak_history,
      },
      token,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 查找用户
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;

    if (!user) {
      return res.status(401).json({ message: '邮箱或密码错误' });
    }

    // 验证密码
    const isValidPassword = await comparePassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: '邮箱或密码错误' });
    }

    // 生成JWT令牌
    const token = generateToken(user.id, user.role);

    res.json({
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
      token,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 获取当前用户信息
router.get('/me', async (req: AuthRequest, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId) as any;

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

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

export default router;
