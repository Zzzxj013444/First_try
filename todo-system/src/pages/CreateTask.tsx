import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Card, 
  Form, 
  Input, 
  Textarea, 
  Select, 
  DatePicker, 
  Button, 
  Space, 
  Message,
  Checkbox,
  Tag,
  TagInput,
} from 'tdesign-react';
import { ArrowLeftIcon, CheckIcon } from 'tdesign-icons-react';
import { getUser, hasPermission } from '../utils/auth';
import { Task, Priority } from '../types';

const TAG_OPTIONS = ['工作', '学习', '生活', '健康', '购物', '旅行', '技术', '报告', '会议'];

export default function CreateTask() {
  const navigate = useNavigate();
  const { id } = useParams();
  const user = getUser();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium' as Priority,
    deadline: '',
    tags: [] as string[],
  });

  const isEdit = !!id;

  useEffect(() => {
    if (isEdit) {
      // 模拟加载任务数据
      setFormData({
        title: '完成项目报告',
        description: '撰写Q1季度项目总结报告',
        priority: 'high',
        deadline: '2026-01-28T23:59:59',
        tags: ['工作', '报告'],
      });
    }
  }, [isEdit, id]);

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      Message.warning('请输入任务标题');
      return;
    }
    if (!formData.deadline) {
      Message.warning('请选择截止时间');
      return;
    }

    setLoading(true);
    // 模拟提交
    setTimeout(() => {
      Message.success(isEdit ? '任务已更新' : '任务已创建');
      navigate('/tasks');
      setLoading(false);
    }, 500);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <Card
        title={
          <Space>
            <Button 
              variant="text" 
              icon={<ArrowLeftIcon />}
              onClick={() => navigate(-1)}
            />
            <span>{isEdit ? '编辑任务' : '创建新任务'}</span>
          </Space>
        }
      >
        <Form labelWidth={100}>
          <Form.FormItem label="任务标题" required>
            <Input
              placeholder="请输入任务标题"
              value={formData.title}
              onChange={(value) => setFormData({ ...formData, title: value })}
            />
          </Form.FormItem>

          <Form.FormItem label="任务描述">
            <Textarea
              placeholder="请输入任务描述"
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              autosize={{ minRows: 4, maxRows: 8 }}
            />
          </Form.FormItem>

          {hasPermission(user, 'premium1') && (
            <>
              <Form.FormItem label="优先级">
                <Select
                  value={formData.priority}
                  onChange={(value) => setFormData({ ...formData, priority: value as Priority })}
                  options={[
                    { label: '高', value: 'high' },
                    { label: '中', value: 'medium' },
                    { label: '低', value: 'low' },
                  ]}
                />
              </Form.FormItem>

              <Form.FormItem label="标签">
                <Select
                  multiple
                  placeholder="选择或输入标签"
                  value={formData.tags}
                  onChange={(value) => setFormData({ ...formData, tags: value as string[] })}
                  options={TAG_OPTIONS.map(tag => ({ label: tag, value: tag }))}
                  filterable
                  creatable
                />
              </Form.FormItem>
            </>
          )}

          <Form.FormItem label="截止时间" required>
            <DatePicker
              enableTimePicker
              format="YYYY-MM-DD HH:mm:ss"
              placeholder="请选择截止时间"
              value={formData.deadline ? new Date(formData.deadline) : undefined}
              onChange={(value) => setFormData({ 
                ...formData, 
                deadline: value ? new Date(value).toISOString() : '' 
              })}
            />
          </Form.FormItem>

          <Form.FormItem>
            <Space>
              <Button
                theme="primary"
                icon={<CheckIcon />}
                loading={loading}
                onClick={handleSubmit}
              >
                {isEdit ? '更新任务' : '创建任务'}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate(-1)}
              >
                取消
              </Button>
            </Space>
          </Form.FormItem>
        </Form>
      </Card>
    </div>
  );
}
