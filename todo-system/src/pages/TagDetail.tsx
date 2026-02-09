import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Space, Tag, Empty } from 'tdesign-react';
import { ArrowLeftIcon, CheckCircleIcon } from 'tdesign-icons-react';
import { getUser, hasPermission } from '../utils/auth';
import { Task } from '../types';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../constants';

export default function TagDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();
  const [tag, setTag] = useState<any>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    if (!hasPermission(user, 'premium1')) {
      navigate('/membership');
      return;
    }

    // 模拟加载标签和任务
    setTag({
      id: '1',
      name: '工作',
      color: '#F5222D',
      icon: '💼',
    });

    const mockTasks: Task[] = [
      {
        id: '1',
        userId: user?.id || '',
        title: '完成项目报告',
        description: '撰写Q1季度项目总结报告',
        priority: 'high',
        status: 'pending',
        deadline: '2026-01-28T23:59:59',
        tags: ['工作', '报告'],
        createdAt: '2026-01-25T10:00:00',
        updatedAt: '2026-01-25T10:00:00',
      },
    ];
    
    setTasks(mockTasks);
  }, [id, user, navigate]);

  const handleCompleteTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: 'completed' as const, completedAt: new Date().toISOString() }
        : task
    ));
  };

  if (!tag) return null;

  return (
    <div className="space-y-6">
      <Card
        title={
          <Space>
            <Button 
              variant="text" 
              icon={<ArrowLeftIcon />}
              onClick={() => navigate('/tags')}
            />
            <span className="text-2xl">{tag.icon}</span>
            <span>{tag.name} 标签</span>
          </Space>
        }
      />

      <Card title={`关联任务 (${tasks.length})`}>
        {tasks.length === 0 ? (
          <Empty description="暂无相关任务" />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size="medium">
            {tasks.map(task => (
              <Card
                key={task.id}
                hoverShadow
                style={{
                  borderLeft: `4px solid ${PRIORITY_COLORS[task.priority]}`,
                }}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className={`font-medium text-lg mb-2 ${task.status === 'completed' ? 'line-through text-gray-400' : ''}`}>
                      {task.title}
                    </div>
                    <div className="text-gray-500 mb-2">{task.description}</div>
                    <Space size="small" wrap>
                      <Tag 
                        theme={
                          task.priority === 'high' ? 'danger' : 
                          task.priority === 'medium' ? 'warning' : 'success'
                        }
                      >
                        {PRIORITY_LABELS[task.priority]}
                      </Tag>
                      <Tag variant="outline">
                        {new Date(task.deadline).toLocaleString()}
                      </Tag>
                      {task.tags.filter(t => t !== tag.name).map(t => (
                        <Tag key={t} variant="outline" size="small">
                          {t}
                        </Tag>
                      ))}
                    </Space>
                  </div>
                  <Button
                    shape="circle"
                    theme="success"
                    variant="outline"
                    onClick={() => handleCompleteTask(task.id)}
                    disabled={task.status === 'completed'}
                  >
                    <CheckCircleIcon />
                  </Button>
                </div>
              </Card>
            ))}
          </Space>
        )}
      </Card>
    </div>
  );
}
