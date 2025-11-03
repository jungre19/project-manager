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
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Edit,
  Calendar,
  Users,
  FileText,
  Clock,
  Target,
  CheckCircle,
  AlertCircle,
  XCircle,
} from 'lucide-react';

interface Requirement {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  type: string;
  storyPoints: number | null;
  createdAt: string;
}

interface Schedule {
  id: string;
  title: string;
  description: string | null;
  type: string;
  status: string;
  priority: string;
  startDate: string;
  endDate: string;
  progress: number;
  assignedTo: string | null;
  createdAt: string;
}

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  priority: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  updatedAt: string;
  requirements: Requirement[];
  schedules: Schedule[];
  _count: {
    requirements: number;
    schedules: number;
  };
}

const statusColors = {
  planning: 'bg-yellow-100 text-yellow-800',
  active: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  pending: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  planned: 'bg-purple-100 text-purple-800',
  cancelled: 'bg-red-100 text-red-800',
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

const statusLabels = {
  planning: '规划中',
  active: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  pending: '待处理',
  in_progress: '进行中',
  completed: '已完成',
  rejected: '已拒绝',
  planned: '已计划',
  cancelled: '已取消',
};

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

const statusIcons = {
  planning: Clock,
  active: Target,
  completed: CheckCircle,
  cancelled: XCircle,
  pending: AlertCircle,
  in_progress: Target,
  completed: CheckCircle,
  rejected: XCircle,
  planned: Calendar,
  cancelled: XCircle,
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchProject();
    }
  }, [params.id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setProject(data);
      } else {
        console.error('Failed to fetch project');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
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

  if (!project) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">项目未找到</h1>
          <p className="text-gray-600 mb-6">您查找的项目可能已被删除或不存在</p>
          <Link href="/projects">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回项目列表
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const StatusIcon =
    statusIcons[project.status as keyof typeof statusIcons] || AlertCircle;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/projects">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {project.name}
              </h1>
              <p className="text-gray-600 mt-1">项目详情和进度管理</p>
            </div>
          </div>
          <Link href={`/projects/${project.id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              编辑项目
            </Button>
          </Link>
        </div>

        {/* 项目基本信息 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <StatusIcon className="h-5 w-5 text-gray-500" />
                <CardTitle>项目概览</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    statusColors[project.status as keyof typeof statusColors]
                  }
                >
                  {statusLabels[project.status as keyof typeof statusLabels]}
                </Badge>
                <Badge
                  className={
                    priorityColors[
                      project.priority as keyof typeof priorityColors
                    ]
                  }
                >
                  {
                    priorityLabels[
                      project.priority as keyof typeof priorityLabels
                    ]
                  }
                  优先级
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">项目描述</h4>
                  <p className="text-gray-600">
                    {project.description || '暂无描述'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">开始时间</h4>
                    <p className="text-gray-600">
                      {project.startDate
                        ? new Date(project.startDate).toLocaleDateString(
                            'zh-CN'
                          )
                        : '未设定'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">结束时间</h4>
                    <p className="text-gray-600">
                      {project.endDate
                        ? new Date(project.endDate).toLocaleDateString('zh-CN')
                        : '未设定'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm text-gray-500">需求总数</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {project._count.requirements}
                        </p>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-sm text-gray-500">排期任务</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {project._count.schedules}
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
                <div className="text-sm text-gray-500">
                  <p>
                    创建时间:{' '}
                    {new Date(project.createdAt).toLocaleString('zh-CN')}
                  </p>
                  <p>
                    更新时间:{' '}
                    {new Date(project.updatedAt).toLocaleString('zh-CN')}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* 需求列表 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>需求列表</span>
                </CardTitle>
                <Badge variant="outline">{project.requirements.length}</Badge>
              </div>
              <CardDescription>项目相关的需求跟踪</CardDescription>
            </CardHeader>
            <CardContent>
              {project.requirements.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>暂无需求</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.requirements.map(requirement => (
                    <div key={requirement.id} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">
                          {requirement.title}
                        </h4>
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
                          {requirement.storyPoints && (
                            <Badge variant="outline">
                              {requirement.storyPoints}SP
                            </Badge>
                          )}
                        </div>
                      </div>
                      {requirement.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {requirement.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 排期列表 */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>排期任务</span>
                </CardTitle>
                <Badge variant="outline">{project.schedules.length}</Badge>
              </div>
              <CardDescription>项目的时间规划和进度跟踪</CardDescription>
            </CardHeader>
            <CardContent>
              {project.schedules.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>暂无排期</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {project.schedules.map(schedule => (
                    <div key={schedule.id} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">
                          {schedule.title}
                        </h4>
                        <div className="flex items-center space-x-2">
                          <Badge
                            className={
                              statusColors[
                                schedule.status as keyof typeof statusColors
                              ]
                            }
                          >
                            {
                              statusLabels[
                                schedule.status as keyof typeof statusLabels
                              ]
                            }
                          </Badge>
                        </div>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p>
                          {new Date(schedule.startDate).toLocaleDateString(
                            'zh-CN'
                          )}{' '}
                          -{' '}
                          {new Date(schedule.endDate).toLocaleDateString(
                            'zh-CN'
                          )}
                        </p>
                        {schedule.progress > 0 && (
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${schedule.progress}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
