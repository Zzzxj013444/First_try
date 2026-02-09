import { Router } from 'express';
import { supabase } from '../config/database';
import { AuthRequest, auth } from '../middleware/auth';

const router = Router();
router.use(auth);

// 更新个人资料
router.put('/profile', async (req: AuthRequest, res) => {
  try {
    const { name, currentSkin } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .update({
        name,
        current_skin: currentSkin,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) throw error;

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

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 更新用户角色
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        role: tier,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) throw error;

    // 创建订阅记录
    const { error: subError } = await supabase
      .from('subscriptions')
      .insert({
        user_id: req.userId,
        tier,
        start_date: new Date().toISOString(),
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        auto_renew: false,
      });

    if (subError) throw subError;

    res.json({
      message: '订阅成功',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
        coins: updatedUser.coins,
        unlockedSkins: updatedUser.unlocked_skins,
        currentSkin: updatedUser.current_skin,
        unlockedBadges: updatedUser.unlocked_badges,
        streakDays: updatedUser.streak_days,
        streakHistory: updatedUser.streak_history,
      },
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
