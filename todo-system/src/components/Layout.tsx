import { useEffect } from 'react';
import { Avatar, Badge } from 'tdesign-react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';

import { getUser, logout, hasPermission } from '../utils/auth';
import { UserRole } from '../types';

// 使用简单的图标替代，避免导入问题
const icons: Record<string, string> = {
  home: '🏠',
  tasks: '📋',
  tags: '🏷️',
  achievements: '🏆',
  membership: '💎',
  settings: '⚙️',
};

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { value: '/dashboard', label: '仪表板', icon: icons.home },
    { value: '/tasks', label: '任务列表', icon: icons.tasks },
  ];

  // 根据用户角色添加菜单项
  if (hasPermission(user, 'premium1')) {
    menuItems.push({ value: '/tags', label: '标签管理', icon: icons.tags });
  }

  if (hasPermission(user, 'premium2')) {
    menuItems.push({ value: '/achievements', label: '成就系统', icon: icons.achievements });
  }

  menuItems.push(
    { value: '/membership', label: '会员服务', icon: icons.membership },
    { value: '/settings', label: '个人设置', icon: icons.settings }
  );

  const getRoleLabel = (role: UserRole) => {
    const labels = {
      basic: '普通用户',
      premium1: '初级Premium',
      premium2: '高级Premium',
    };
    return labels[role];
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* 侧边栏 */}
      <div style={{ width: '240px', backgroundColor: '#001529', color: '#fff' }}>
        <div style={{ padding: '24px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff', margin: 0 }}>
            待办管理系统
          </h1>
        </div>
        <div style={{ padding: '12px' }}>
          {menuItems.map(item => (
            <div
              key={item.value}
              onClick={() => navigate(item.value)}
              style={{
                padding: '12px 16px',
                marginBottom: '8px',
                borderRadius: '4px',
                cursor: 'pointer',
                backgroundColor: location.pathname === item.value ? '#1890ff' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 主内容区 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* 顶部导航 */}
        <header
          style={{
            backgroundColor: '#fff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '64px',
          }}
        >
          <div></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {user.role === 'premium2' && (
              <Badge count={user.coins} theme="primary">
                <span style={{ fontSize: '24px' }}>💰</span>
              </Badge>
            )}
            <button
              onClick={() => navigate('/settings')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                backgroundColor: '#f5f5f5',
                borderRadius: '8px',
                padding: '8px',
                border: 'none',
              }}
            >
              <Avatar size="medium">{user.name.charAt(0).toUpperCase()}</Avatar>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: '500', color: '#1890ff' }}>{user.name}</div>
                <div style={{ fontSize: '12px', color: '#ff6b00' }}>{getRoleLabel(user.role)}</div>
              </div>
            </button>
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: '#ff4d4f',
                color: '#fff',
                padding: '8px 16px',
                borderRadius: '4px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              退出
            </button>
          </div>
        </header>

        {/* 内容区 */}
        <main style={{ padding: '24px', backgroundColor: '#f0f2f5', flex: 1 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
