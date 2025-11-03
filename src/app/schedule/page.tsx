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
  Calendar,
  Target,
  Users,
  Clock,
  CheckCircle,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import { format, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface Project {
  id: string;
  name: string;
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
  createdAt: string;
  updatedAt: string;
  project: Project;
}

const statusColors = {
  planned: 'bg-purple-100 text-purple-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

const typeIcons = {
  task: Target,
  milestone: CheckCircle,
  meeting: Users,
  review: Clock,
};

const statusLabels = {
  planned: '已计划',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

const typeLabels = {
  task: '任务',
  milestone: '里程碑',
  meeting: '会议',
  review: '评审',
};

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [assignedToFilter, setAssignedToFilter] = useState('');

  useEffect(() => {
    fetchSchedules();
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [
    searchTerm,
    statusFilter,
    priorityFilter,
    typeFilter,
    projectFilter,
    assignedToFilter,
  ]);

  const fetchSchedules = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (statusFilter) params.append('status', statusFilter);
      if (priorityFilter) params.append('priority', priorityFilter);
      if (typeFilter) params.append('type', typeFilter);
      if (projectFilter) params.append('projectId', projectFilter);
      if (assignedToFilter) params.append('assignedTo', assignedToFilter);

      const response = await fetch(`/api/schedules?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setSchedules(data);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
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

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (!confirm('确定要删除这个排期吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSchedules(schedules.filter(s => s.id !== scheduleId));
      } else {
        alert('删除排期失败');
      }
    } catch (error) {
      console.error('Error deleting schedule:', error);
      alert('删除排期失败');
    }
  };

  const getScheduleStatus = (schedule: Schedule) => {
    const now = new Date();
    const start = new Date(schedule.startDate);
    const end = new Date(schedule.endDate);

    if (schedule.status === 'completed') return 'completed';
    if (schedule.status === 'cancelled') return 'cancelled';
    if (schedule.status === 'in_progress') return 'in_progress';

    if (now < start) return 'planned';
    if (now >= start && now <= end) return 'in_progress';
    if (now > end) return 'planned'; // Overdue but still marked as planned
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 20) return 'bg-yellow-500';
    return 'bg-red-500';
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
            <h1 className="text-3xl font-bold text-gray-900">排期管理</h1>
            <p className="text-gray-600 mt-1">管理项目时间规划和任务进度</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link href="/schedule/gantt">
              <Button variant="outline">
                <Calendar className="h-4 w-4 mr-2" />
                甘特图
              </Button>
            </Link>
            <Link href="/schedule/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                新建排期
              </Button>
            </Link>
          </div>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">总排期</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {schedules.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm text-gray-500">进行中</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {
                      schedules.filter(
                        s => getScheduleStatus(s) === 'in_progress'
                      ).length
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">已完成</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {schedules.filter(s => s.status === 'completed').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm text-gray-500">已逾期</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {
                      schedules.filter(s => {
                        const status = getScheduleStatus(s);
                        const now = new Date();
                        const end = new Date(s.endDate);
                        return status !== 'completed' && now > end;
                      }).length
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="搜索排期..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={projectFilter}
                onChange={e => setProjectFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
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
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              >
                <option value="">所有状态</option>
                <option value="planned">已计划</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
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
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
              >
                <option value="">所有类型</option>
                <option value="task">任务</option>
                <option value="milestone">里程碑</option>
                <option value="meeting">会议</option>
                <option value="review">评审</option>
              </select>
              <Input
                placeholder="负责人..."
                value={assignedToFilter}
                onChange={e => setAssignedToFilter(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* 排期列表 */}
        {schedules.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-gray-400 mb-4">
                <Calendar className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                没有找到排期
              </h3>
              <p className="text-gray-600 text-center mb-6">
                {searchTerm ||
                statusFilter ||
                priorityFilter ||
                typeFilter ||
                projectFilter ||
                assignedToFilter
                  ? '尝试调整筛选条件'
                  : '创建第一个排期开始规划'}
              </p>
              {!searchTerm &&
                !statusFilter &&
                !priorityFilter &&
                !typeFilter &&
                !projectFilter &&
                !assignedToFilter && (
                  <Link href="/schedule/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      创建排期
                    </Button>
                  </Link>
                )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {schedules.map(schedule => {
              const TypeIcon =
                typeIcons[schedule.type as keyof typeof typeIcons] || Target;
              const actualStatus = getScheduleStatus(schedule);
              const isOverdue =
                actualStatus !== 'completed' &&
                new Date() > new Date(schedule.endDate);

              return (
                <Card
                  key={schedule.id}
                  className={`hover:shadow-lg transition-shadow ${isOverdue ? 'border-red-200 bg-red-50' : ''}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <TypeIcon className="h-5 w-5 text-gray-500" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            {schedule.title}
                            {isOverdue && (
                              <Badge className="ml-2 bg-red-100 text-red-800">
                                逾期
                              </Badge>
                            )}
                          </h3>
                          <div className="flex items-center space-x-2">
                            <Badge
                              className={
                                statusColors[
                                  actualStatus as keyof typeof statusColors
                                ]
                              }
                            >
                              {
                                statusLabels[
                                  actualStatus as keyof typeof statusLabels
                                ]
                              }
                            </Badge>
                            <Badge
                              className={
                                priorityColors[
                                  schedule.priority as keyof typeof priorityColors
                                ]
                              }
                            >
                              {
                                priorityLabels[
                                  schedule.priority as keyof typeof priorityLabels
                                ]
                              }
                            </Badge>
                          </div>
                        </div>
                        {schedule.description && (
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {schedule.description}
                          </p>
                        )}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">
                              {format(
                                new Date(schedule.startDate),
                                'yyyy年MM月dd日',
                                { locale: zhCN }
                              )}{' '}
                              -{' '}
                              {format(
                                new Date(schedule.endDate),
                                'yyyy年MM月dd日',
                                { locale: zhCN }
                              )}
                            </span>
                            <span className="text-sm font-medium text-gray-900">
                              {schedule.progress}% 完成
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all ${getProgressColor(schedule.progress)}`}
                              style={{ width: `${schedule.progress}%` }}
                            ></div>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>项目: {schedule.project.name}</span>
                            <span>
                              类型:{' '}
                              {
                                typeLabels[
                                  schedule.type as keyof typeof typeLabels
                                ]
                              }
                            </span>
                            {schedule.assignedTo && (
                              <span>负责人: {schedule.assignedTo}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Link href={`/schedule/${schedule.id}`}>
                          <Button variant="ghost" size="sm">
                            查看详情
                          </Button>
                        </Link>
                        <Link href={`/schedule/${schedule.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSchedule(schedule.id)}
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
