'use client';

import { useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Filter,
  FileText,
  Bug,
  Wrench,
  CheckSquare,
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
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
  createdAt: string;
  updatedAt: string;
  project: Project;
}

const statusColors = {
  pending: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

const typeIcons = {
  feature: FileText,
  bug: Bug,
  improvement: Wrench,
  task: CheckSquare,
};

const statusLabels = {
  pending: '待处理',
  in_progress: '进行中',
  completed: '已完成',
  rejected: '已拒绝',
};

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

const typeLabels = {
  feature: '功能需求',
  bug: 'Bug',
  improvement: '改进',
  task: '任务',
};

export default function RequirementsPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');

  useEffect(() => {
    fetchRequirements();
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchRequirements();
  }, [searchTerm, statusFilter, priorityFilter, typeFilter, projectFilter]);

  const fetchRequirements = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      if (typeFilter) params.append('type', typeFilter);
      if (projectFilter) params.append('projectId', projectFilter);

      const response = await fetch(`/api/requirements?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setRequirements(data);
      }
    } catch (error) {
      console.error('Error fetching requirements:', error);
    } finally {
      setLoading(false);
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

  const handleDeleteRequirement = async (requirementId: string) => {
    if (!confirm('确定要删除这个需求吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/requirements/${requirementId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRequirements(requirements.filter(r => r.id !== requirementId));
      } else {
        alert('删除需求失败');
      }
    } catch (error) {
      console.error('Error deleting requirement:', error);
      alert('删除需求失败');
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">加载中...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">需求管理</h1>
            <p className="text-gray-600 mt-1">管理和跟踪所有项目需求</p>
          </div>
          <Link href="/requirements/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新建需求
            </Button>
          </Link>
        </div>

        {/* 筛选和搜索 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>筛选和搜索</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="搜索需求..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={projectFilter}
                onChange={e => setProjectFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有项目</option>
                {projects.map(project => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有状态</option>
                <option value="pending">待处理</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完成</option>
                <option value="rejected">已拒绝</option>
              </select>
              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有优先级</option>
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="urgent">紧急</option>
              </select>
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有类型</option>
                <option value="feature">功能需求</option>
                <option value="bug">Bug修复</option>
                <option value="improvement">改进优化</option>
                <option value="task">技术任务</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* 需求列表 */}
        {requirements.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                没有找到需求
              </h3>
              <p className="text-gray-600 text-center mb-6">
                {searchTerm ||
                statusFilter ||
                priorityFilter ||
                typeFilter ||
                projectFilter
                  ? '尝试调整筛选条件'
                  : '创建第一个需求开始管理'}
              </p>
              {!searchTerm &&
                !statusFilter &&
                !priorityFilter &&
                !typeFilter &&
                !projectFilter && (
                  <Link href="/requirements/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      创建需求
                    </Button>
                  </Link>
                )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {requirements.map(requirement => {
              const TypeIcon =
                typeIcons[requirement.type as keyof typeof typeIcons] ||
                FileText;
              return (
                <Card
                  key={requirement.id}
                  className="hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <TypeIcon className="h-5 w-5 text-gray-500" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            {requirement.title}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <Badge
                              className={
                                statusColors[
                                  requirement.status as keyof typeof statusColors
                                ]
                              }
                            >
                              {
                                statusLabels[
                                  requirement.status as keyof typeof statusLabels
                                ]
                              }
                            </Badge>
                            <Badge
                              className={
                                priorityColors[
                                  requirement.priority as keyof typeof priorityColors
                                ]
                              }
                            >
                              {
                                priorityLabels[
                                  requirement.priority as keyof typeof priorityLabels
                                ]
                              }
                            </Badge>
                            {requirement.storyPoints && (
                              <Badge variant="outline">
                                {requirement.storyPoints}SP
                              </Badge>
                            )}
                          </div>
                        </div>
                        {requirement.description && (
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {requirement.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>项目: {requirement.project.name}</span>
                          <span>
                            类型:{' '}
                            {
                              typeLabels[
                                requirement.type as keyof typeof typeLabels
                              ]
                            }
                          </span>
                          {requirement.assignedTo && (
                            <span>负责人: {requirement.assignedTo}</span>
                          )}
                          <span>
                            更新:{' '}
                            {new Date(requirement.updatedAt).toLocaleDateString(
                              'zh-CN'
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Link href={`/requirements/${requirement.id}`}>
                          <Button variant="ghost" size="sm">
                            查看详情
                          </Button>
                        </Link>
                        <Link href={`/requirements/${requirement.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleDeleteRequirement(requirement.id)
                          }
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
