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
  User,
  Target,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  FileText,
  Bug,
  Wrench,
  CheckSquare,
} from 'lucide-react';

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
  createdBy: string | null;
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

const typeIcons = {
  feature: FileText,
  bug: Bug,
  improvement: Wrench,
  task: CheckSquare,
};

const typeLabels = {
  feature: '功能需求',
  bug: 'Bug修复',
  improvement: '改进优化',
  task: '技术任务',
};

const statusIcons = {
  pending: Clock,
  in_progress: Target,
  completed: CheckCircle,
  rejected: XCircle,
};

export default function RequirementDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchRequirement();
    }
  }, [params.id]);

  const fetchRequirement = async () => {
    try {
      const response = await fetch(`/api/requirements/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setRequirement(data);
      } else {
        console.error('Failed to fetch requirement');
      }
    } catch (error) {
      console.error('Error fetching requirement:', error);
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

  const StatusIcon =
    statusIcons[requirement.status as keyof typeof statusIcons] || AlertCircle;
  const TypeIcon =
    typeIcons[requirement.type as keyof typeof typeIcons] || FileText;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/requirements">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {requirement.title}
              </h1>
              <p className="text-gray-600 mt-1">需求详情和状态跟踪</p>
            </div>
          </div>
          <Link href={`/requirements/${requirement.id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              编辑需求
            </Button>
          </Link>
        </div>

        {/* 需求基本信息 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TypeIcon className="h-5 w-5 text-gray-500" />
                <CardTitle>需求概览</CardTitle>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    statusColors[
                      requirement.status as keyof typeof statusColors
                    ]
                  }
                >
                  <StatusIcon className="h-3 w-3 mr-1" />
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
                  优先级
                </Badge>
                {requirement.storyPoints && (
                  <Badge variant="outline">{requirement.storyPoints}SP</Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">需求描述</h4>
                  <div className="text-gray-600 whitespace-pre-wrap">
                    {requirement.description || '暂无描述'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">需求类型</h4>
                    <div className="flex items-center space-x-2">
                      <TypeIcon className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">
                        {
                          typeLabels[
                            requirement.type as keyof typeof typeLabels
                          ]
                        }
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">所属项目</h4>
                    <Link
                      href={`/projects/${requirement.project.id}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {requirement.project.name}
                    </Link>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  {requirement.assignedTo && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">负责人</h4>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600">
                          {requirement.assignedTo}
                        </span>
                      </div>
                    </div>
                  )}
                  {requirement.createdBy && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">创建人</h4>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600">
                          {requirement.createdBy}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                <div className="text-sm text-gray-500 space-y-1">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      创建时间:{' '}
                      {new Date(requirement.createdAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      更新时间:{' '}
                      {new Date(requirement.updatedAt).toLocaleString('zh-CN')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 项目状态信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>项目状态</span>
            </CardTitle>
            <CardDescription>需求所属项目的当前状态</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">
                  {requirement.project.name}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  项目ID: {requirement.project.id}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    requirement.project.status === 'active'
                      ? 'bg-blue-100 text-blue-800'
                      : requirement.project.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : requirement.project.status === 'planning'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                  }
                >
                  {requirement.project.status === 'active'
                    ? '进行中'
                    : requirement.project.status === 'completed'
                      ? '已完成'
                      : requirement.project.status === 'planning'
                        ? '规划中'
                        : '已取消'}
                </Badge>
                <Link href={`/projects/${requirement.project.id}`}>
                  <Button variant="outline" size="sm">
                    查看项目
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 快速操作 */}
        <Card>
          <CardHeader>
            <CardTitle>快速操作</CardTitle>
            <CardDescription>常用的需求操作和快捷方式</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href={`/requirements/${requirement.id}/edit`}>
                <Button variant="outline" className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  编辑需求
                </Button>
              </Link>
              <Link href={`/projects/${requirement.project.id}`}>
                <Button variant="outline" className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  查看项目
                </Button>
              </Link>
              <Link href="/requirements">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  返回列表
                </Button>
              </Link>
              <Link href="/requirements/new">
                <Button variant="outline" className="w-full">
                  <CheckSquare className="h-4 w-4 mr-2" />
                  新建需求
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
