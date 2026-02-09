import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Space } from 'tdesign-react';
import { MessagePlugin } from 'tdesign-react';
import { setUser } from '../utils/auth';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async () => {
    console.log('登录按钮被点击', formData);

    if (!formData.email || !formData.password) {
      MessagePlugin.warning('请填写完整的登录信息');
      return;
    }

    console.log('开始登录流程...');

    setLoading(true);
    try {
      // 模拟用户数据
      let userRole = 'basic';
      if (formData.email.includes('premium2')) {
        userRole = 'premium2';
      } else if (formData.email.includes('premium1')) {
        userRole = 'premium1';
      }

      const mockUser = {
        id: 'mock-user-id',
        email: formData.email,
        name: '225020532',
        role: userRole,
        subscriptionTier: userRole,
        coins: userRole === 'premium2' ? 1000 : userRole === 'premium1' ? 500 : 100,
        streakDays: userRole === 'premium2' ? 5 : userRole === 'premium1' ? 3 : 0,
        unlockedBadges: userRole === 'premium2' ? ['badge-1', 'badge-2'] : userRole === 'premium1' ? ['badge-1'] : [],
        unlockedSkins: userRole === 'premium2' ? ['skin-1', 'skin-2'] : [],
        currentSkin: 'default',
        createdAt: new Date().toISOString(),
      };

      console.log('保存用户数据', mockUser);

      localStorage.setItem('todo_token', 'mock-token-' + Date.now());
      localStorage.setItem('todo_user', JSON.stringify(mockUser));
      setUser(mockUser);

      console.log('准备跳转到 Dashboard');
      MessagePlugin.success('登录成功');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('登录错误', error);
      MessagePlugin.error(error.message || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  console.log('Login 组件渲染');
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <Card style={{ width: '100%', maxWidth: 400 }} title="登录">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Form labelWidth={80}>
            <Form.FormItem label="邮箱" name="email">
              <Input
                type="email"
                placeholder="请输入邮箱"
                value={formData.email}
                onChange={(value) => setFormData({ ...formData, email: value })}
              />
            </Form.FormItem>
            <Form.FormItem label="密码" name="password">
              <Input
                type="password"
                placeholder="请输入密码"
                value={formData.password}
                onChange={(value) => setFormData({ ...formData, password: value })}
              />
            </Form.FormItem>
          </Form>
          <Button
            theme="primary"
            size="large"
            block
            loading={loading}
            onClick={handleSubmit}
          >
            登录
          </Button>
          <div className="text-center text-sm text-gray-500">
            还没有账号？ <Link to="/register" className="text-blue-500">立即注册</Link>
          </div>
          <div className="text-xs text-gray-400 mt-4 p-3 bg-gray-50 rounded">
            <div className="font-medium mb-2">测试账户：</div>
            <div>普通用户：user_basic@test.com / Test1234</div>
            <div>初级Premium：user_premium1@test.com / Test1234</div>
            <div>高级Premium：user_premium2@test.com / Test1234</div>
          </div>
        </Space>
      </Card>
    </div>
  );
}
