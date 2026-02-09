import axios from 'axios';
import { User, Task, Tag } from '../types';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('todo_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 认证API
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  
  register: (email: string, password: string, name: string) =>
    api.post('/auth/register', { email, password, name }),
  
  getCurrentUser: () =>
    api.get('/auth/me'),
};

// 用户API
export const userAPI = {
  updateProfile: (data: Partial<User>) =>
    api.put('/users/profile', data),
  
  subscribe: (tier: string) =>
    api.post('/users/subscribe', { tier }),
};

// 任务API
export const taskAPI = {
  getTasks: (params?: any) =>
    api.get('/tasks', { params }),
  
  getTaskById: (id: string) =>
    api.get(`/tasks/${id}`),
  
  createTask: (task: Partial<Task>) =>
    api.post('/tasks', task),
  
  updateTask: (id: string, task: Partial<Task>) =>
    api.put(`/tasks/${id}`, task),
  
  deleteTask: (id: string) =>
    api.delete(`/tasks/${id}`),
  
  completeTask: (id: string) =>
    api.post(`/tasks/${id}/complete`),
  
  batchCompleteTasks: (ids: string[]) =>
    api.post('/tasks/batch-complete', { ids }),
  
  batchDeleteTasks: (ids: string[]) =>
    api.post('/tasks/batch-delete', { ids }),
  
  exportTasks: (format: string) =>
    api.get(`/tasks/export?format=${format}`),
};

// 标签API
export const tagAPI = {
  getTags: () =>
    api.get('/tags'),
  
  createTag: (tag: Partial<Tag>) =>
    api.post('/tags', tag),
  
  updateTag: (id: string, tag: Partial<Tag>) =>
    api.put(`/tags/${id}`, tag),
  
  deleteTag: (id: string) =>
    api.delete(`/tags/${id}`),
};

// 成就API
export const achievementAPI = {
  getAchievements: () =>
    api.get('/achievements'),
  
  unlockBadge: (badgeId: string) =>
    api.post('/achievements/unlock', { badgeId }),
  
  purchaseSkin: (skinId: string) =>
    api.post('/achievements/purchase-skin', { skinId }),
  
  activateSkin: (skinId: string) =>
    api.post('/achievements/activate-skin', { skinId }),
};

export default api;
