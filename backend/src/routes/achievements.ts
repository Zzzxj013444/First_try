import { Router } from 'express';
import { supabase } from '../config/database';
import { AuthRequest, auth, requireRole } from '../middleware/auth';

const router = Router();
router.use(auth);

// 获取成就信息
router.get('/', async (req: AuthRequest, res) => {
  try {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 获取用户的金币交易记录
    const { data: transactions, error: transError } = await supabase
      .from('coin_transactions')
      .select('*')
      .eq('user_id', req.userId)
      .order('created_at', { ascending: false })
      .limit(10);

    res.json({
      coins: user.coins,
      unlockedBadges: user.unlocked_badges,
      unlockedSkins: user.unlocked_skins,
      currentSkin: user.current_skin,
      streakDays: user.streak_days,
      recentTransactions: transactions || [],
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 解锁徽章
router.post('/unlock', async (req: AuthRequest, res) => {
  try {
    const { badgeId } = req.body;

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 徽章价格定义
    const BADGE_PRICES: Record<string, number> = {
      'beginner': 0,
      'diligent': 50,
      'efficiency-master': 100,
      'streak-newbie': 200,
      'time-manager': 300,
      'priority-master': 400,
      'achievement-expert': 500,
    };

    const price = BADGE_PRICES[badgeId];
    if (price === undefined) {
      return res.status(400).json({ message: '无效的徽章ID' });
    }

    // 检查是否已解锁
    if (user.unlocked_badges?.includes(badgeId)) {
      return res.status(400).json({ message: '徽章已解锁' });
    }

    // 检查金币是否足够
    if (user.coins < price) {
      return res.status(400).json({ message: '金币不足' });
    }

    // 解锁徽章
    const newBadges = [...(user.unlocked_badges || []), badgeId];
    const newCoins = user.coins - price;

    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        unlocked_badges: newBadges,
        coins: newCoins,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) throw error;

    // 记录金币交易
    await supabase
      .from('coin_transactions')
      .insert({
        user_id: req.userId,
        type: 'spent',
        amount: price,
        description: `兑换徽章: ${badgeId}`,
      });

    res.json({
      message: '徽章解锁成功',
      coins: newCoins,
      unlockedBadges: newBadges,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 购买皮肤
router.post('/purchase-skin', async (req: AuthRequest, res) => {
  try {
    const { skinId } = req.body;

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 皮肤价格定义
    const SKIN_PRICES: Record<string, number> = {
      'simple-white': 100,
      'deep-blue': 300,
      'forest-green': 500,
      'violet': 800,
      'dark-night': 1200,
    };

    const price = SKIN_PRICES[skinId];
    if (price === undefined) {
      return res.status(400).json({ message: '无效的皮肤ID' });
    }

    // 检查是否已拥有
    if (user.unlocked_skins?.includes(skinId)) {
      return res.status(400).json({ message: '皮肤已拥有' });
    }

    // 检查金币是否足够
    if (user.coins < price) {
      return res.status(400).json({ message: '金币不足' });
    }

    // 购买皮肤
    const newSkins = [...(user.unlocked_skins || []), skinId];
    const newCoins = user.coins - price;

    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        unlocked_skins: newSkins,
        coins: newCoins,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) throw error;

    // 记录金币交易
    await supabase
      .from('coin_transactions')
      .insert({
        user_id: req.userId,
        type: 'spent',
        amount: price,
        description: `购买主题: ${skinId}`,
      });

    res.json({
      message: '皮肤购买成功',
      coins: newCoins,
      unlockedSkins: newSkins,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// 激活皮肤
router.post('/activate-skin', async (req: AuthRequest, res) => {
  try {
    const { skinId } = req.body;

    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.userId)
      .single();

    if (userError || !user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    // 检查是否拥有该皮肤
    if (!user.unlocked_skins?.includes(skinId)) {
      return res.status(400).json({ message: '请先购买此皮肤' });
    }

    // 激活皮肤
    const { data: updatedUser, error } = await supabase
      .from('users')
      .update({
        current_skin: skinId,
        updated_at: new Date().toISOString(),
      })
      .eq('id', req.userId)
      .select()
      .single();

    if (error) throw error;

    res.json({
      message: '皮肤已激活',
      currentSkin: skinId,
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
