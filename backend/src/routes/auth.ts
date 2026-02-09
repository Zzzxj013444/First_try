import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { supabase } from '../config/database';
import { generateToken } from '../config/jwt';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// 用户注册
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // 检查邮箱是否已存在
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ message: '该邮箱已被注册' });
    }

    // 加密密码
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email,
        password: hashedPassword,
        name,
        role: 'basic',
        coins: 0,
        unlocked_skins: [],
        current_skin: 'simple-white',
        unlocked_badges: ['beginner'],
        streak_days: 0,
        streak_history: [],
      })
      .select()
      .single();

    if (error) throw error;

    // 生成JWT令牌
    const token = generateToken(newUser.id, newUser.role);

    res.status(201).json({
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
        coins: newUser.coins,
        unlockedSkins: newUser.unlocked_skins,
        currentSkin: newUser.current_skin,
        unlockedBadges: newUser.unlocked_badges,
        streakDays: newUser.streak_days,
        streakHistory: newUser.streak_history,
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
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(401).json({ message: '邮箱或密码错误' });
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password);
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
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (error || !user) {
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
