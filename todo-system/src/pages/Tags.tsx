import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, Space, Input } from 'tdesign-react';
import { AddIcon, EditIcon, DeleteIcon } from 'tdesign-icons-react';
import { getUser, hasPermission } from '../utils/auth';
import { Tag as TagType } from '../types';

const ICONS = ['🏷️', '📌', '🎯', '💡', '⭐', '🔖', '📝', '📋', '✨', '🚀'];

export default function Tags() {
  const navigate = useNavigate();
  const user = getUser();
  const [tags, setTags] = useState<TagType[]>([]);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<TagType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    color: '#0052D9',
    icon: '🏷️',
  });

  useEffect(() => {
    loadTags();
  }, []);

  const loadTags = () => {
    // 模拟数据
    const mockTags: TagType[] = [
      {
        id: '1',
        userId: user?.id || '',
        name: '工作',
        color: '#F5222D',
        icon: '💼',
        createdAt: '2026-01-20T10:00:00',
      },
      {
        id: '2',
        userId: user?.id || '',
        name: '学习',
        color: '#1890FF',
        icon: '📚',
        createdAt: '2026-01-21T10:00:00',
      },
      {
        id: '3',
        userId: user?.id || '',
        name: '生活',
        color: '#52C41A',
        icon: '🏠',
        createdAt: '2026-01-22T10:00:00',
      },
    ];
    setTags(mockTags);
  };

  const handleCreate = () => {
    setEditingTag(null);
    setFormData({ name: '', color: '#0052D9', icon: '🏷️' });
    setDialogVisible(true);
  };

  const handleEdit = (tag: TagType) => {
    setEditingTag(tag);
    setFormData({
      name: tag.name,
      color: tag.color,
      icon: tag.icon,
    });
    setDialogVisible(true);
  };

  const handleDelete = (tagId: string) => {
    if (window.confirm('确定要删除这个标签吗？')) {
      setTags(tags.filter(tag => tag.id !== tagId));
      alert('标签已删除');
    }
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert('请输入标签名称');
      return;
    }

    if (editingTag) {
      // 更新标签
      setTags(tags.map(tag =>
        tag.id === editingTag.id
          ? { ...tag, ...formData }
          : tag
      ));
      alert('标签已更新');
    } else {
      // 创建标签
      const newTag: TagType = {
        id: Date.now().toString(),
        userId: user?.id || '',
        name: formData.name,
        color: formData.color,
        icon: formData.icon,
        createdAt: new Date().toISOString(),
      };
      setTags([...tags, newTag]);
      alert('标签已创建');
    }

    setDialogVisible(false);
  };

  const handleTagClick = (tagId: string) => {
    navigate(`/tags/${tagId}`);
  };

  if (!hasPermission(user, 'premium1')) {
    return (
      <Card>
        <h3 className="text-lg font-medium mb-4">标签管理</h3>
        <p className="text-gray-500">
          此功能需要订阅Premium套餐才能使用。
        </p>
        <Button
          theme="primary"
          onClick={() => navigate('/membership')}
          style={{ marginTop: 16 }}
        >
          查看订阅方案
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card
        title="标签管理"
        extra={
          <Button
            theme="primary"
            icon={<AddIcon />}
            onClick={handleCreate}
          >
            新建标签
          </Button>
        }
      >
        {tags.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            暂无标签，点击上方按钮创建
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {tags.map(tag => (
              <div
                key={tag.id}
                style={{
                  border: '1px solid #e8e8e8',
                  borderRadius: '8px',
                  padding: '16px',
                  cursor: 'pointer',
                  borderLeft: `4px solid ${tag.color}`,
                }}
                onClick={() => handleTagClick(tag.id)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">{tag.icon}</span>
                      <span className="font-medium">{tag.name}</span>
                    </div>
                    <div
                      className="w-8 h-8 rounded-full border-2"
                      style={{ borderColor: tag.color }}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Button
                      size="small"
                      variant="text"
                      icon={<EditIcon />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(tag);
                      }}
                    />
                    <Button
                      size="small"
                      variant="text"
                      theme="danger"
                      icon={<DeleteIcon />}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(tag.id);
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 简单的对话框 */}
      {dialogVisible && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px',
            width: '400px',
            maxWidth: '90%',
          }}>
            <h3 className="text-lg font-medium mb-4">
              {editingTag ? '编辑标签' : '新建标签'}
            </h3>
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              <div>
                <label className="block text-sm font-medium mb-2">标签名称</label>
                <Input
                  placeholder="请输入标签名称"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">标签图标</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {ICONS.map(icon => (
                    <button
                      key={icon}
                      onClick={() => setFormData({ ...formData, icon })}
                      style={{
                        fontSize: '24px',
                        padding: '8px',
                        borderRadius: '4px',
                        border: formData.icon === icon ? '2px solid #1890ff' : '1px solid #d9d9d9',
                        backgroundColor: formData.icon === icon ? '#e6f7ff' : 'white',
                        cursor: 'pointer',
                      }}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">标签颜色</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['#F5222D', '#FA8C16', '#FAAD14', '#52C41A', '#1890FF', '#722ED1', '#EB2F96'].map(color => (
                    <button
                      key={color}
                      onClick={() => setFormData({ ...formData, color })}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '4px',
                        border: formData.color === color ? '2px solid #1890ff' : '1px solid #d9d9d9',
                        backgroundColor: color,
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </div>
            </Space>
            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <Button theme="default" onClick={() => setDialogVisible(false)}>
                取消
              </Button>
              <Button theme="primary" onClick={handleSubmit}>
                确定
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
