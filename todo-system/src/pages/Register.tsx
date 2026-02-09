import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Message, Card, Space } from 'tdesign-react';
import { authAPI } from '../api';
import { setToken, setUser } from '../utils/auth';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      Message.warning('请填写完整的注册信息');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Message.warning('两次输入的密码不一致');
      return;
    }

    if (formData.password.length < 6) {
      Message.warning('密码长度至少6位');
      return;
    }

    setLoading(true);
    try {
      const resp = await authAPI.register(formData.email, formData.password, formData.name);
      const { user, token } = resp.data;
      if (token && user) {
        setToken(token);
        setUser(user);
        Message.success('注册成功，已自动登录');
        navigate('/dashboard');
      } else {
        Message.success('注册成功，请登录');
        navigate('/login');
      }
    } catch (error: any) {
      Message.error(error.response?.data?.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center p-4">
      <Card style={{ width: '100%', maxWidth: 400 }} title="注册">
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <Form labelWidth={80}>
            <Form.FormItem label="姓名" name="name">
              <Input
                placeholder="请输入姓名"
                value={formData.name}
                onChange={(value) => setFormData({ ...formData, name: value })}
              />
            </Form.FormItem>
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
                placeholder="请输入密码（至少6位）"
                value={formData.password}
                onChange={(value) => setFormData({ ...formData, password: value })}
              />
            </Form.FormItem>
            <Form.FormItem label="确认密码" name="confirmPassword">
              <Input
                type="password"
                placeholder="请再次输入密码"
                value={formData.confirmPassword}
                onChange={(value) => setFormData({ ...formData, confirmPassword: value })}
                onEnter={handleSubmit}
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
            注册
          </Button>
          <div className="text-center text-sm text-gray-500">
            已有账号？ <Link to="/login" className="text-blue-500">立即登录</Link>
          </div>
        </Space>
      </Card>
    </div>
  );
}
