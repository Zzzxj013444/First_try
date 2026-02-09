import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Form, Input, Button, Space, Message, Dialog, Avatar, Divider } from 'tdesign-react';
import { getUser, setUser, logout } from '../utils/auth';
import { User } from '../types';

export default function Settings() {
  const navigate = useNavigate();
  const user = getUser();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleUpdateProfile = async () => {
    if (!formData.name.trim()) {
      Message.warning('请输入姓名');
      return;
    }

    setLoading(true);
    // 模拟更新
    setTimeout(() => {
      const updatedUser = { 
        ...user!, 
        name: formData.name 
      };
      setUser(updatedUser);
      Message.success('个人资料已更新');
      setLoading(false);
    }, 500);
  };

  const handlePasswordChange = () => {
    Dialog.confirm({
      title: '修改密码',
      content: '修改密码功能需要后端API支持',
      theme: 'info',
    });
  };

  const handleDeleteAccount = () => {
    Dialog.confirm({
      title: '确认删除账户',
      content: '删除账户后，您的所有数据将被永久删除，此操作不可恢复。',
      theme: 'danger',
      onConfirm: () => {
        Message.success('账户已删除');
        logout();
        navigate('/login');
      },
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Card title="个人设置">
        <div className="space-y-8">
          {/* 个人信息 */}
          <div>
            <h3 className="text-lg font-medium mb-4">个人资料</h3>
            <div className="flex items-center space-x-6 mb-6">
              <Avatar size="large">{user?.name.charAt(0).toUpperCase()}</Avatar>
              <div>
                <div className="font-medium text-lg">{user?.name}</div>
                <div className="text-gray-500">{user?.email}</div>
                <div className="mt-1">
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm">
                    {user?.role === 'basic' ? '普通用户' : 
                     user?.role === 'premium1' ? '初级Premium' : '高级Premium'}
                  </span>
                </div>
              </div>
            </div>

            <Form labelWidth={100}>
              <Form.FormItem label="姓名">
                <Input
                  placeholder="请输入姓名"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                />
              </Form.FormItem>
              <Form.FormItem label="邮箱">
                <Input
                  type="email"
                  placeholder="请输入邮箱"
                  value={formData.email}
                  disabled
                />
              </Form.FormItem>
              <Form.FormItem>
                <Space>
                  <Button
                    theme="primary"
                    loading={loading}
                    onClick={handleUpdateProfile}
                  >
                    保存修改
                  </Button>
                </Space>
              </Form.FormItem>
            </Form>
          </div>

          <Divider />

          {/* 账户安全 */}
          <div>
            <h3 className="text-lg font-medium mb-4">账户安全</h3>
            <Space direction="vertical" style={{ width: '100%' }} size="medium">
              <Button
                variant="outline"
                onClick={handlePasswordChange}
              >
                修改密码
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/membership')}
              >
                管理订阅
              </Button>
            </Space>
          </div>

          <Divider />

          {/* 危险操作 */}
          <div>
            <h3 className="text-lg font-medium mb-4 text-red-500">危险操作</h3>
            <Button
              theme="danger"
              variant="outline"
              onClick={handleDeleteAccount}
            >
              删除账户
            </Button>
          </div>
        </div>
      </Card>

      {/* 关于 */}
      <Card title="关于">
        <div className="space-y-2 text-gray-600">
          <div>版本: 1.0.0</div>
          <div>一个智能待办事项管理系统</div>
          <div>帮助用户高效组织、分类和追踪任务</div>
        </div>
      </Card>
    </div>
  );
}
