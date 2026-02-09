import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Space } from 'tdesign-react';
import { MessagePlugin } from 'tdesign-react';
import { authAPI } from '../api';
import { setUser, setToken } from '../utils/auth';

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
      const resp = await authAPI.login(formData.email, formData.password);
      const { user, token } = resp.data;
      if (token && user) {
        setToken(token);
        setUser(user);
        MessagePlugin.success('登录成功');
        navigate('/dashboard');
      } else {
        MessagePlugin.error('登录失败，未收到有效响应');
      }
    } catch (error: any) {
      MessagePlugin.error(error.response?.data?.message || error.message || '登录失败');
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
