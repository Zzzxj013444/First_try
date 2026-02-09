import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Radio, Button, Space, Dialog, Message, Tag } from 'tdesign-react';
import { getUser, setUser } from '../utils/auth';
import { UserRole } from '../types';
import { SUBSCRIPTIONS } from '../constants';

export default function Membership() {
  const navigate = useNavigate();
  const user = getUser();
  const [selectedTier, setSelectedTier] = useState<UserRole>(user?.role || 'basic');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = (tier: UserRole) => {
    if (tier === user?.role) {
      Message.info('您已经是当前会员等级');
      return;
    }

    Dialog.confirm({
      title: '确认订阅',
      content: `确定要订阅${SUBSCRIPTIONS.find(s => s.tier === tier)?.name}吗？`,
      onConfirm: async () => {
        setLoading(true);
        // 模拟支付流程
        setTimeout(() => {
          const updatedUser = { ...user!, role: tier };
          setUser(updatedUser);
          Message.success('订阅成功！');
          setLoading(false);
          navigate('/dashboard');
        }, 1000);
      },
    });
  };

  const renderSubscriptionCard = (tier: UserRole) => {
    const subscription = SUBSCRIPTIONS.find(s => s.tier === tier);
    if (!subscription) return null;

    const isCurrent = user?.role === tier;
    const isUpgrade = SUBSCRIPTIONS.findIndex(s => s.tier === tier) > SUBSCRIPTIONS.findIndex(s => s.tier === user?.role);

    return (
      <Card
        key={tier}
        hoverShadow
        style={{
          border: isCurrent ? '2px solid #0052D9' : undefined,
          backgroundColor: isCurrent ? '#E8F3FF' : undefined,
        }}
      >
        <div className="text-center mb-4">
          <div className="text-2xl font-bold mb-2">{subscription.name}</div>
          <div className="text-4xl font-bold text-blue-600 mb-2">
            ${subscription.price}
            <span className="text-sm font-normal text-gray-500">/月</span>
          </div>
          {isCurrent && (
            <Tag theme="success" variant="light">
              当前套餐
            </Tag>
          )}
        </div>

        <div className="space-y-3 mb-6">
          {subscription.features.map((feature, index) => (
            <div key={index} className="flex items-start space-x-2">
              <span className="text-green-500">✓</span>
              <span className="text-sm">{feature}</span>
            </div>
          ))}
        </div>

        <Button
          theme={isCurrent ? 'default' : 'primary'}
          size="large"
          block
          disabled={isCurrent}
          loading={loading}
          onClick={() => handleSubscribe(tier)}
        >
          {isCurrent ? '当前套餐' : isUpgrade ? '立即升级' : '降级订阅'}
        </Button>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Card title="会员服务">
        <p className="text-gray-600 mb-6">
          选择最适合您的会员套餐，解锁更多高级功能
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {renderSubscriptionCard('basic')}
          {renderSubscriptionCard('premium1')}
          {renderSubscriptionCard('premium2')}
        </div>
      </Card>

      <Card title="常见问题">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <div className="font-medium mb-2">Q: 如何升级会员？</div>
            <div className="text-gray-600">
              A: 在上方选择您想要的套餐，点击"立即升级"按钮即可升级会员。
            </div>
          </div>
          <div>
            <div className="font-medium mb-2">Q: 可以降级会员吗？</div>
            <div className="text-gray-600">
              A: 可以，您可以随时选择降级到低级套餐。但请注意，降级后高级功能将不可用。
            </div>
          </div>
          <div>
            <div className="font-medium mb-2">Q: Premium套餐包含哪些高级功能？</div>
            <div className="text-gray-600">
              A: Premium套餐包含任务标签管理、优先级设置、高级筛选、统计报表等功能。
            </div>
          </div>
          <div>
            <div className="font-medium mb-2">Q: 高级Premium的成就系统如何运作？</div>
            <div className="text-gray-600">
              A: 完成任务可获得金币奖励，连续完成任务可获得连胜奖励，金币可用来兑换主题皮肤和徽章。
            </div>
          </div>
        </Space>
      </Card>
    </div>
  );
}
