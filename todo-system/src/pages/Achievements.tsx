import { useState, useEffect } from 'react';
import { Card, Tabs, Badge, Space, Dialog, Message, Statistic, Progress } from 'tdesign-react';
import { getUser, setUser, hasPermission } from '../utils/auth';
import { BADGES, THEME_SKINS, ENCOURAGEMENT_MESSAGES } from '../constants';
import { Task, User } from '../types';

export default function Achievements() {
  const user = getUser();
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [coins, setCoins] = useState(user?.coins || 0);
  const [activeTab, setActiveTab] = useState('badges');
  const [encouragement, setEncouragement] = useState('');

  useEffect(() => {
    if (!hasPermission(user, 'premium2')) {
      return;
    }

    // 模拟加载数据
    setUnlockedBadges(user?.unlockedBadges || ['beginner']);
    setCoins(user?.coins || 150);
    
    const msg = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)];
    setEncouragement(msg);
  }, [user?.id]); // 只依赖用户ID，而不是整个用户对象

  if (!hasPermission(user, 'premium2')) {
    return (
      <Card>
        <h3 className="text-lg font-medium mb-4">成就系统</h3>
        <p className="text-gray-500 mb-4">
          此功能需要订阅高级Premium套餐才能使用。
        </p>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <span className="text-2xl">💎</span>
            <span className="font-medium">高级Premium专属功能</span>
          </div>
          <div className="text-sm text-gray-600">
            • 任务完成奖励系统<br/>
            • 连胜奖励机制<br/>
            • 成就徽章收藏<br/>
            • 主题皮肤商店
          </div>
        </div>
        <button
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          onClick={() => window.location.href = '/membership'}
        >
          查看订阅方案
        </button>
      </Card>
    );
  }

  const handleUnlockBadge = (badgeId: string, price: number) => {
    if (unlockedBadges.includes(badgeId)) {
      alert('您已拥有此徽章');
      return;
    }

    if (coins < price) {
      alert('金币不足');
      return;
    }

    if (window.confirm(`确定要消耗 ${price} 金币兑换此徽章吗？`)) {
      // 使用函数式更新获取最新状态
      setCoins(prevCoins => {
        const newCoins = prevCoins - price;
        setUnlockedBadges(prevBadges => {
          const newBadges = [...prevBadges, badgeId];
          // 更新用户数据
          const updatedUser = {
            ...user!,
            coins: newCoins,
            unlockedBadges: newBadges
          };
          setUser(updatedUser);
          return newBadges;
        });
        return newCoins;
      });
      alert('徽章兑换成功！');
    }
  };

  const handlePurchaseSkin = (skinId: string, price: number) => {
    if (user?.unlockedSkins?.includes(skinId)) {
      alert('您已拥有此主题');
      return;
    }

    if (coins < price) {
      alert('金币不足');
      return;
    }

    if (window.confirm(`确定要消耗 ${price} 金币购买此主题吗？`)) {
      setCoins(prevCoins => {
        const newCoins = prevCoins - price;
        const newSkins = [...(user?.unlockedSkins || []), skinId];
        const updatedUser = {
          ...user!,
          coins: newCoins,
          unlockedSkins: newSkins
        };
        setUser(updatedUser);
        return newCoins;
      });
      alert('主题购买成功！');
    }
  };

  const handleActivateSkin = (skinId: string) => {
    if (!user?.unlockedSkins?.includes(skinId)) {
      Message.warning('请先购买此主题');
      return;
    }

    const updatedUser = { ...user!, currentSkin: skinId };
    setUser(updatedUser);
    Message.success('主题已激活');
  };

  return (
    <div className="space-y-6">
      {/* 金币和鼓励语 */}
      <Card>
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-4xl mb-2">💰</div>
              <div className="text-2xl font-bold">{coins}</div>
              <div className="text-gray-500">当前金币</div>
            </div>
            <div className="flex-1 ml-8 bg-blue-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <div className="font-medium">{encouragement}</div>
                  <div className="text-sm text-gray-500">完成更多任务，获取更多金币奖励！</div>
                </div>
              </div>
            </div>
          </div>

          {/* 统计 */}
          <div className="grid grid-cols-3 gap-4">
            <Statistic
              title="已解锁徽章"
              value={unlockedBadges.length}
              suffix={` / ${BADGES.length}`}
            />
            <Statistic
              title="已拥有主题"
              value={user?.unlockedSkins?.length || 0}
              suffix={` / ${THEME_SKINS.length}`}
            />
            <Statistic
              title="当前连胜"
              value={user?.streakDays || 0}
              suffix="天"
            />
          </div>
        </Space>
      </Card>

      {/* 标签页 */}
      <Card>
        <div className="flex space-x-4 mb-6">
          <button
            className={`px-6 py-2 rounded-lg font-medium ${
              activeTab === 'badges'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            onClick={() => setActiveTab('badges')}
          >
            徽章收藏
          </button>
          <button
            className={`px-6 py-2 rounded-lg font-medium ${
              activeTab === 'skins'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            onClick={() => setActiveTab('skins')}
          >
            主题商店
          </button>
        </div>

        {activeTab === 'badges' && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {BADGES.map(badge => {
              const isUnlocked = unlockedBadges.includes(badge.id);
              return (
                <Card
                  key={badge.id}
                  hoverShadow
                  style={{
                    opacity: isUnlocked ? 1 : 0.6,
                    border: isUnlocked ? '2px solid #52C41A' : undefined,
                  }}
                >
                  <div className="text-center">
                    <div className="text-5xl mb-3">{badge.icon}</div>
                    <div className="font-medium mb-2">{badge.name}</div>
                    <div className="text-xs text-gray-500 mb-3">{badge.description}</div>
                    {isUnlocked ? (
                      <Badge theme="success" variant="light">
                        已解锁
                      </Badge>
                    ) : badge.price === 0 ? (
                      <Badge theme="primary" variant="light">
                        自动解锁
                      </Badge>
                    ) : (
                      <button
                        className="px-4 py-2 bg-yellow-500 text-white rounded-lg text-sm hover:bg-yellow-600"
                        onClick={() => handleUnlockBadge(badge.id, badge.price)}
                      >
                        {badge.price} 金币
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {activeTab === 'skins' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {THEME_SKINS.map(skin => {
              const isOwned = user?.unlockedSkins?.includes(skin.id);
              const isActive = user?.currentSkin === skin.id;
              return (
                <Card
                  key={skin.id}
                  hoverShadow
                  style={{
                    opacity: isActive ? 1 : isOwned ? 0.8 : 0.6,
                    border: isActive ? '2px solid #0052D9' : undefined,
                  }}
                >
                  <div className="text-center">
                    <div
                      className="w-full h-32 rounded-lg mb-4 flex items-center justify-center"
                      style={{ backgroundColor: skin.colors.background }}
                    >
                      <span className="text-6xl">🎨</span>
                    </div>
                    <div className="font-medium text-lg mb-2">{skin.name}</div>
                    <div className="text-xs text-gray-500 mb-2">{skin.preview}</div>
                    <div className="flex items-center justify-center space-x-2 mb-4">
                      <div
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: skin.colors.primary }}
                      />
                      <div
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: skin.colors.secondary }}
                      />
                      <div
                        className="w-6 h-6 rounded-full"
                        style={{ backgroundColor: skin.colors.background }}
                      />
                    </div>

                    {isActive ? (
                      <span className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg">
                        当前主题
                      </span>
                    ) : isOwned ? (
                      <button
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
                        onClick={() => handleActivateSkin(skin.id)}
                      >
                        激活主题
                      </button>
                    ) : (
                      <button
                        className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
                        onClick={() => handlePurchaseSkin(skin.id, skin.price)}
                      >
                        {skin.price} 金币
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
