'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Layout } from '@/components/layout/layout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Save, Trash2 } from 'lucide-react';

interface Project {
  id: string;
  name: string;
  status: string;
}

interface Schedule {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  type: string;
  startDate: string;
  endDate: string;
  progress: number;
  assignedTo: string | null;
  projectId: string;
  project: Project;
}

export default function EditSchedulePage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'planned',
    priority: 'medium',
    type: 'task',
    startDate: '',
    endDate: '',
    assignedTo: '',
    progress: '0',
    projectId: '',
  });

  useEffect(() => {
    if (params.id) {
      fetchSchedule();
      fetchProjects();
    }
  }, [params.id]);

  const fetchSchedule = async () => {
    try {
      const response = await fetch(`/api/schedules/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setSchedule(data);
        setFormData({
          title: data.title,
          description: data.description || '',
          status: data.status,
          priority: data.priority,
          type: data.type,
          startDate: data.startDate.split('T')[0],
          endDate: data.endDate.split('T')[0],
          assignedTo: data.assignedTo || '',
          progress: data.progress.toString(),
          projectId: data.projectId,
        });
      } else {
        console.error('Failed to fetch schedule');
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects');
      if (response.ok) {
        const data = await response.json();
        setProjects(data);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      alert('请输入排期标题');
      return;
    }

    if (!formData.projectId) {
      alert('请选择所属项目');
      return;
    }

    if (!formData.startDate || !formData.endDate) {
      alert('请选择开始和结束日期');
      return;
    }

    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      alert('结束日期必须晚于开始日期');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/schedules/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          progress: parseInt(formData.progress),
        }),
      });

      if (response.ok) {
        router.push(`/schedule/${params.id}`);
      } else {
        const error = await response.json();
        alert(error.error || '更新排期失败');
      }
    } catch (error) {
      console.error('Error updating schedule:', error);
      alert('更新排期失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确定要删除这个排期吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/schedules/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/schedule');
      } else {
        alert('删除排期失败');
      }
    } catch (error) {
      console.error('Error deleting schedule:', error);
      alert('删除排期失败');
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  if (fetchLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      </Layout>
    );
  }

  if (!schedule) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">排期未找到</h1>
          <p className="text-gray-600 mb-6">您查找的排期可能已被删除或不存在</p>
          <Link href="/schedule">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回排期列表
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href={`/schedule/${params.id}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">编辑排期</h1>
              <p className="text-gray-600 mt-1">更新排期信息和进度</p>
            </div>
          </div>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            删除排期
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>排期信息</CardTitle>
            <CardDescription>更新排期的基本信息和进度状态</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">排期标题 *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="输入排期标题"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">排期描述</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="详细描述排期任务的目标、要求和交付物"
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="projectId">所属项目 *</Label>
                  <select
                    id="projectId"
                    name="projectId"
                    value={formData.projectId}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  >
                    {projects.map(project => (
                      <option key={project.id} value={project.id}>
                        {project.name} (
                        {project.status === 'active'
                          ? '进行中'
                          : project.status === 'planning'
                            ? '规划中'
                            : project.status === 'completed'
                              ? '已完成'
                              : '已取消'}
                        )
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">排期类型</Label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="task">任务</option>
                    <option value="milestone">里程碑</option>
                    <option value="meeting">会议</option>
                    <option value="review">评审</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">开始日期 *</Label>
                  <Input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">结束日期 *</Label>
                  <Input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    min={formData.startDate}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">排期状态</Label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="planned">已计划</option>
                    <option value="in_progress">进行中</option>
                    <option value="completed">已完成</option>
                    <option value="cancelled">已取消</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">优先级</Label>
                  <select
                    id="priority"
                    name="priority"
                    value={formData.priority}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="low">低</option>
                    <option value="medium">中</option>
                    <option value="high">高</option>
                    <option value="urgent">紧急</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="progress">完成进度 (%)</Label>
                  <Input
                    id="progress"
                    name="progress"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.progress}
                    onChange={handleInputChange}
                    placeholder="0-100"
                  />
                  <p className="text-xs text-gray-500">
                    任务完成的百分比 (0-100)
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedTo">负责人</Label>
                  <Input
                    id="assignedTo"
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleInputChange}
                    placeholder="输入负责人姓名"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-4 pt-4">
                <Button type="submit" disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? '保存中...' : '保存更改'}
                </Button>
                <Link href={`/schedule/${params.id}`}>
                  <Button variant="outline" type="button">
                    取消
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
