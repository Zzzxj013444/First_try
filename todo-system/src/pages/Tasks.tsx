import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Table, 
  Button, 
  Card, 
  Space, 
  Tag, 
  Input, 
  Select, 
  DatePicker,
  Dialog,
  Message,
  Empty,
  Checkbox,
} from 'tdesign-react';
import { 
  AddIcon, 
  EditIcon, 
  DeleteIcon, 
  CheckCircleIcon, 
  SearchIcon,
  DownloadIcon,
  UploadIcon,
} from 'tdesign-icons-react';
import { getUser, hasPermission } from '../utils/auth';
import { Task, Priority } from '../types';
import { PRIORITY_COLORS, PRIORITY_LABELS } from '../constants';

export default function Tasks() {
  const navigate = useNavigate();
  const { tagId } = useParams();
  const user = getUser();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  
  // 筛选条件
  const [filters, setFilters] = useState({
    search: '',
    priority: '' as Priority | '',
    status: '' as 'pending' | 'completed' | '',
  });

  useEffect(() => {
    loadTasks();
  }, [tagId]);

  const loadTasks = () => {
    setLoading(true);
    // 模拟数据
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
    ];
    setTasks(mockTasks);
    setLoading(false);
  };

  const getFilteredTasks = () => {
    return tasks.filter(task => {
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const titleMatch = task.title.toLowerCase().includes(searchLower);
        const descMatch = task.description.toLowerCase().includes(searchLower);
        if (!titleMatch && !descMatch) return false;
      }
      if (filters.priority && task.priority !== filters.priority) return false;
      if (filters.status && task.status !== filters.status) return false;
      if (tagId && !task.tags.includes(tagId)) return false;
      return true;
    });
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { ...task, status: 'completed' as const, completedAt: new Date().toISOString() }
        : task
    ));
    Message.success('任务已完成');
  };

  const handleDeleteTask = (taskId: string) => {
    Dialog.confirm({
      title: '确认删除',
      content: '确定要删除这个任务吗？',
      onConfirm: () => {
        setTasks(tasks.filter(task => task.id !== taskId));
        Message.success('任务已删除');
      },
    });
  };

  const handleBatchComplete = () => {
    if (selectedRowKeys.length === 0) {
      Message.warning('请先选择任务');
      return;
    }
    setTasks(tasks.map(task => 
      selectedRowKeys.includes(task.id) 
        ? { ...task, status: 'completed' as const, completedAt: new Date().toISOString() }
        : task
    ));
    setSelectedRowKeys([]);
    Message.success(`已完成 ${selectedRowKeys.length} 个任务`);
  };

  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      Message.warning('请先选择任务');
      return;
    }
    Dialog.confirm({
      title: '确认删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 个任务吗？`,
      onConfirm: () => {
        setTasks(tasks.filter(task => !selectedRowKeys.includes(task.id)));
        setSelectedRowKeys([]);
        Message.success('任务已删除');
      },
    });
  };

  const getPriorityTheme = (priority: Priority) => {
    const themes = {
      high: 'danger',
      medium: 'warning',
      low: 'success',
    };
    return themes[priority];
  };

  const filteredTasks = getFilteredTasks();

  const columns = [
    {
      colKey: 'select',
      type: 'multiple' as const,
      width: 60,
    },
    {
      colKey: 'title',
      title: '任务标题',
      width: 250,
      cell: ({ row }: { row: Task }) => (
        <div>
          <div className={row.status === 'completed' ? 'line-through text-gray-400' : ''}>
            {row.title}
          </div>
        </div>
      ),
    },
    {
      colKey: 'priority',
      title: '优先级',
      width: 100,
      cell: ({ row }: { row: Task }) => (
        hasPermission(user, 'premium1') ? (
          <Tag theme={getPriorityTheme(row.priority) as any}>
            {PRIORITY_LABELS[row.priority]}
          </Tag>
        ) : (
          <span>-</span>
        )
      ),
    },
    {
      colKey: 'tags',
      title: '标签',
      width: 150,
      cell: ({ row }: { row: Task }) => (
        hasPermission(user, 'premium1') ? (
          <Space size={4} wrap>
            {row.tags.map(tag => (
              <Tag key={tag} size="small" variant="outline">
                {tag}
              </Tag>
            ))}
          </Space>
        ) : (
          <span>-</span>
        )
      ),
    },
    {
      colKey: 'deadline',
      title: '截止时间',
      width: 180,
      cell: ({ row }: { row: Task }) => new Date(row.deadline).toLocaleString(),
    },
    {
      colKey: 'status',
      title: '状态',
      width: 100,
      cell: ({ row }: { row: Task }) => (
        <Tag theme={row.status === 'completed' ? 'success' : 'warning'}>
          {row.status === 'completed' ? '已完成' : '进行中'}
        </Tag>
      ),
    },
    {
      colKey: 'action',
      title: '操作',
      width: 200,
      cell: ({ row }: { row: Task }) => (
        <Space>
          <Button
            size="small"
            shape="circle"
            theme="success"
            variant="outline"
            onClick={() => handleCompleteTask(row.id)}
            disabled={row.status === 'completed'}
          >
            <CheckCircleIcon />
          </Button>
          <Button
            size="small"
            shape="circle"
            theme="primary"
            variant="outline"
            onClick={() => navigate(`/tasks/edit/${row.id}`)}
          >
            <EditIcon />
          </Button>
          <Button
            size="small"
            shape="circle"
            theme="danger"
            variant="outline"
            onClick={() => handleDeleteTask(row.id)}
          >
            <DeleteIcon />
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* 筛选栏 */}
      <Card>
        <Space wrap>
          <Input
            placeholder="搜索任务"
            prefixIcon={<SearchIcon />}
            style={{ width: 200 }}
            value={filters.search}
            onChange={(value) => setFilters({ ...filters, search: value })}
          />
          {hasPermission(user, 'premium1') && (
            <Select
              placeholder="优先级"
              style={{ width: 120 }}
              value={filters.priority}
              onChange={(value) => setFilters({ ...filters, priority: value as Priority })}
              options={[
                { label: '全部', value: '' },
                { label: '高', value: 'high' },
                { label: '中', value: 'medium' },
                { label: '低', value: 'low' },
              ]}
            />
          )}
          <Select
            placeholder="状态"
            style={{ width: 120 }}
            value={filters.status}
            onChange={(value) => setFilters({ ...filters, status: value as any })}
            options={[
              { label: '全部', value: '' },
              { label: '进行中', value: 'pending' },
              { label: '已完成', value: 'completed' },
            ]}
          />
          <Button
            theme="primary"
            icon={<AddIcon />}
            onClick={() => navigate('/tasks/create')}
          >
            新建任务
          </Button>
          {selectedRowKeys.length > 0 && (
            <>
              <Button
                theme="success"
                onClick={handleBatchComplete}
              >
                批量完成
              </Button>
              <Button
                theme="danger"
                onClick={handleBatchDelete}
              >
                批量删除
              </Button>
            </>
          )}
        </Space>
      </Card>

      {/* 任务列表 */}
      <Card>
        {filteredTasks.length === 0 ? (
          <Empty description="暂无任务" />
        ) : (
          <Table
            columns={columns}
            data={filteredTasks}
            rowKey="id"
            loading={loading}
            selectedRowKeys={selectedRowKeys}
            onSelectChange={(value) => setSelectedRowKeys(value as string[])}
            pagination={{
              total: filteredTasks.length,
              pageSize: 10,
            }}
          />
        )}
      </Card>
    </div>
  );
}
