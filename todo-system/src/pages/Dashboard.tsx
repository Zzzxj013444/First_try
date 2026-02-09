import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Row, Col, Statistic, Button, Tag, Timeline, Space, Progress, Empty } from 'tdesign-react';
import { TaskIcon, CheckCircleIcon, TimeIcon, ArrowRightIcon } from 'tdesign-icons-react';
import { getUser, hasPermission } from '../utils/auth';
import { Task, TimePartition } from '../types';
import { partitionTasksByTime, calculateTaskStatistics } from '../utils/taskUtils';
import { PRIORITY_COLORS, PRIORITY_LABELS, ENCOURAGEMENT_MESSAGES } from '../constants';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [partitions, setPartitions] = useState<TimePartition[]>([]);
  const [statistics, setStatistics] = useState<any>(null);
  const [encouragement, setEncouragement] = useState('');

  useEffect(() => {
    // 模拟加载数据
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
      {
        id: '2',
        userId: user?.id || '',
        title: '学习React新特性',
        description: '学习React 18的新特性和最佳实践',
        priority: 'medium',
        status: 'completed',
        deadline: '2026-01-27T18:00:00',
        tags: ['学习', '技术'],
        createdAt: '2026-01-20T10:00:00',
        updatedAt: '2026-01-27T15:00:00',
        completedAt: '2026-01-27T15:00:00',
      },
      {
        id: '3',
        userId: user?.id || '',
        title: '健身锻炼',
        description: '去健身房进行力量训练',
        priority: 'low',
        status: 'pending',
        deadline: '2026-01-29T20:00:00',
        tags: ['健康', '运动'],
        createdAt: '2026-01-26T08:00:00',
        updatedAt: '2026-01-26T08:00:00',
      },
    ];
    
    setTasks(mockTasks);
    
    const partitioned = partitionTasksByTime(mockTasks.filter(t => t.status === 'pending'));
    setPartitions(partitioned);
    
    const stats = calculateTaskStatistics(mockTasks);
    setStatistics(stats);
    
    // 随机鼓励语句
    const msg = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)];
    setEncouragement(msg);
  }, [user?.id]); // 只依赖用户ID，而不是整个用户对象

  const getPriorityColor = (priority: string) => {
    return PRIORITY_COLORS[priority as keyof typeof PRIORITY_COLORS];
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: 'completed' as const, completedAt: new Date().toISOString() }
        : task
    ));
    const updatedTasks = tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: 'completed' as const, completedAt: new Date().toISOString() }
        : task
    );
    const partitioned = partitionTasksByTime(updatedTasks.filter(t => t.status === 'pending'));
    setPartitions(partitioned);
    const stats = calculateTaskStatistics(updatedTasks);
    setStatistics(stats);
  };

  return (
    <div className="space-y-6">
      {/* 欢迎语 */}
      {user?.role === 'premium2' && encouragement && (
        <Card>
          <Space align="center">
            <span className="text-2xl">🎉</span>
            <div>
              <div className="font-medium text-lg">{encouragement}</div>
              <div className="text-sm text-gray-500">继续加油，你一定能达成目标！</div>
            </div>
          </Space>
        </Card>
      )}

      {/* 统计卡片 */}
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总任务"
              value={statistics?.total || 0}
              suffix={<TaskIcon />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="已完成"
              value={statistics?.completed || 0}
              theme="success"
              suffix={<CheckCircleIcon />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="进行中"
              value={statistics?.pending || 0}
              theme="warning"
              suffix={<TimeIcon />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="完成率"
              value={statistics?.total ? Math.round((statistics.completed / statistics.total) * 100) : 0}
              suffix="%"
            />
            <Progress 
              percentage={statistics?.total ? Math.round((statistics.completed / statistics.total) * 100) : 0}
              size="small"
              theme="success"
            />
          </Card>
        </Col>
      </Row>

      {/* 任务分区 */}
      <Row gutter={[16, 16]}>
        {partitions.map(partition => (
          <Col span={6} key={partition.name}>
            <Card 
              title={
                <Space>
                  <span>{partition.name}</span>
                  <Tag theme={partition.count > 0 ? 'warning' : 'default'}>
                    {partition.count}
                  </Tag>
                </Space>
              }
            >
              {partition.tasks.length === 0 ? (
                <Empty description="暂无任务" />
              ) : (
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                  {partition.tasks.slice(0, 3).map(task => (
                    <Card
                      key={task.id}
                      size="small"
                      hoverShadow
                      style={{
                        borderLeft: `4px solid ${getPriorityColor(task.priority)}`,
                      }}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-medium mb-1">{task.title}</div>
                          <Space size="small">
                            <Tag 
                              size="small"
                              theme={
                                task.priority === 'high' ? 'danger' : 
                                task.priority === 'medium' ? 'warning' : 'success'
                              }
                            >
                              {PRIORITY_LABELS[task.priority]}
                            </Tag>
                            {hasPermission(user, 'premium1') && task.tags.slice(0, 2).map(tag => (
                              <Tag key={tag} size="small">{tag}</Tag>
                            ))}
                          </Space>
                        </div>
                        <Button
                          size="small"
                          shape="circle"
                          theme="success"
                          variant="outline"
                          onClick={() => handleCompleteTask(task.id)}
                        >
                          <CheckCircleIcon />
                        </Button>
                      </div>
                    </Card>
                  ))}
                  {partition.tasks.length > 3 && (
                    <Button
                      variant="text"
                      size="small"
                      onClick={() => navigate('/tasks')}
                    >
                      查看全部 {partition.tasks.length} 个任务
                      <ArrowRightIcon />
                    </Button>
                  )}
                </Space>
              )}
            </Card>
          </Col>
        ))}
      </Row>

      {/* 快捷操作 */}
      <Card title="快捷操作">
        <Space>
          <Button 
            theme="primary" 
            icon={<TaskIcon />}
            onClick={() => navigate('/tasks/create')}
          >
            创建新任务
          </Button>
          <Button 
            icon={<ArrowRightIcon />}
            onClick={() => navigate('/tasks')}
          >
            查看所有任务
          </Button>
          {hasPermission(user, 'premium1') && (
            <Button 
              onClick={() => navigate('/tags')}
            >
              管理标签
            </Button>
          )}
          {hasPermission(user, 'premium2') && (
            <Button 
              onClick={() => navigate('/achievements')}
            >
              查看成就
            </Button>
          )}
        </Space>
      </Card>
    </div>
  );
}
