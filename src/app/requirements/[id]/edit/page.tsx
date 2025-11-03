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

interface Requirement {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  type: string;
  storyPoints: number | null;
  assignedTo: string | null;
  projectId: string;
  project: Project;
}

export default function EditRequirementPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    type: 'feature',
    storyPoints: '',
    assignedTo: '',
    projectId: '',
  });

  useEffect(() => {
    if (params.id) {
      fetchRequirement();
      fetchProjects();
    }
  }, [params.id]);

  const fetchRequirement = async () => {
    try {
      const response = await fetch(`/api/requirements/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setRequirement(data);
        setFormData({
          title: data.title,
          description: data.description || '',
          status: data.status,
          priority: data.priority,
          type: data.type,
          storyPoints: data.storyPoints?.toString() || '',
          assignedTo: data.assignedTo || '',
          projectId: data.projectId,
        });
      } else {
        console.error('Failed to fetch requirement');
      }
    } catch (error) {
      console.error('Error fetching requirement:', error);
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
      alert('请输入需求标题');
      return;
    }

    if (!formData.projectId) {
      alert('请选择所属项目');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/requirements/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          storyPoints: formData.storyPoints
            ? parseInt(formData.storyPoints)
            : null,
        }),
      });

      if (response.ok) {
        router.push(`/requirements/${params.id}`);
      } else {
        const error = await response.json();
        alert(error.error || '更新需求失败');
      }
    } catch (error) {
      console.error('Error updating requirement:', error);
      alert('更新需求失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('确定要删除这个需求吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/requirements/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/requirements');
      } else {
        alert('删除需求失败');
      }
    } catch (error) {
      console.error('Error deleting requirement:', error);
      alert('删除需求失败');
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

  if (!requirement) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">需求未找到</h1>
          <p className="text-gray-600 mb-6">您查找的需求可能已被删除或不存在</p>
          <Link href="/requirements">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回需求列表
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
            <Link href={`/requirements/${params.id}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">编辑需求</h1>
              <p className="text-gray-600 mt-1">更新需求信息和状态</p>
            </div>
          </div>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            删除需求
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>需求信息</CardTitle>
            <CardDescription>更新需求的基本信息和配置</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">需求标题 *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="输入需求标题"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">需求描述</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="详细描述需求的功能、用户故事、验收标准等"
                  rows={6}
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
                  <Label htmlFor="type">需求类型</Label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="feature">功能需求</option>
                    <option value="bug">Bug修复</option>
                    <option value="improvement">改进优化</option>
                    <option value="task">技术任务</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">需求状态</Label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="pending">待处理</option>
                    <option value="in_progress">进行中</option>
                    <option value="completed">已完成</option>
                    <option value="rejected">已拒绝</option>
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
                  <Label htmlFor="storyPoints">故事点</Label>
                  <Input
                    id="storyPoints"
                    name="storyPoints"
                    type="number"
                    min="0"
                    max="100"
                    value={formData.storyPoints}
                    onChange={handleInputChange}
                    placeholder="1, 2, 3, 5, 8, 13..."
                  />
                  <p className="text-xs text-gray-500">
                    敏捷开发中的复杂度估算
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
                <Link href={`/requirements/${params.id}`}>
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
