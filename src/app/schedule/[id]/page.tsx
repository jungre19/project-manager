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
  BarChart3,
  Timer,
} from 'lucide-react';
import { format, isAfter, isBefore, addDays, differenceInDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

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

const typeIcons = {
  task: Target,
  milestone: CheckCircle,
  meeting: User,
  review: Clock,
};

const typeLabels = {
  task: '任务',
  milestone: '里程碑',
  meeting: '会议',
  review: '评审',
};

const statusIcons = {
  planned: Calendar,
  in_progress: Target,
  completed: CheckCircle,
  cancelled: XCircle,
};

export default function ScheduleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchSchedule();
    }
  }, [params.id]);

  const fetchSchedule = async () => {
    try {
      const response = await fetch(`/api/schedules/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setSchedule(data);
      } else {
        console.error('Failed to fetch schedule');
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setLoading(false);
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
    return 'planned'; // Overdue but still marked as planned
  };

  const getTimeStatus = (schedule: Schedule) => {
    const now = new Date();
    const start = new Date(schedule.startDate);
    const end = new Date(schedule.endDate);

    if (schedule.status === 'completed')
      return { text: '已完成', color: 'text-green-600' };
    if (schedule.status === 'cancelled')
      return { text: '已取消', color: 'text-red-600' };

    if (now < start) {
      const daysUntilStart = differenceInDays(start, now);
      return {
        text: `还有 ${daysUntilStart} 天开始`,
        color: daysUntilStart <= 3 ? 'text-orange-600' : 'text-blue-600',
      };
    }

    if (now >= start && now <= end) {
      const daysUntilEnd = differenceInDays(end, now);
      return {
        text: `还有 ${daysUntilEnd} 天结束`,
        color: daysUntilEnd <= 3 ? 'text-red-600' : 'text-green-600',
      };
    }

    const daysOverdue = differenceInDays(now, end);
    return {
      text: `已逾期 ${daysOverdue} 天`,
      color: 'text-red-600',
    };
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getDurationInfo = (schedule: Schedule) => {
    const start = new Date(schedule.startDate);
    const end = new Date(schedule.endDate);
    const duration = differenceInDays(end, start) + 1;

    return {
      duration,
      durationText: `${duration} 天`,
      workDays: Math.ceil((duration * 5) / 7), // 粗略估算工作日
      workDaysText: `约 ${Math.ceil((duration * 5) / 7)} 个工作日`,
    };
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

  const actualStatus = getScheduleStatus(schedule);
  const StatusIcon =
    statusIcons[actualStatus as keyof typeof statusIcons] || AlertCircle;
  const TypeIcon = typeIcons[schedule.type as keyof typeof typeIcons] || Target;
  const timeStatus = getTimeStatus(schedule);
  const durationInfo = getDurationInfo(schedule);
  const isOverdue =
    actualStatus !== 'completed' && new Date() > new Date(schedule.endDate);

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/schedule">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {schedule.title}
              </h1>
              <p className="text-gray-600 mt-1">排期详情和进度跟踪</p>
            </div>
          </div>
          <Link href={`/schedule/${schedule.id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              编辑排期
            </Button>
          </Link>
        </div>

        {/* 排期基本信息 */}
        <Card className={isOverdue ? 'border-red-200 bg-red-50' : ''}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <TypeIcon className="h-5 w-5 text-gray-500" />
                <CardTitle>排期概览</CardTitle>
                {isOverdue && (
                  <Badge className="bg-red-100 text-red-800">
                    <AlertCircle className="h-3 w-3 mr-1" />
                    逾期
                  </Badge>
                )}
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    statusColors[actualStatus as keyof typeof statusColors]
                  }
                >
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {statusLabels[actualStatus as keyof typeof statusLabels]}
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
                  优先级
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">排期描述</h4>
                  <div className="text-gray-600 whitespace-pre-wrap">
                    {schedule.description || '暂无描述'}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">排期类型</h4>
                    <div className="flex items-center space-x-2">
                      <TypeIcon className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">
                        {typeLabels[schedule.type as keyof typeof typeLabels]}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">所属项目</h4>
                    <Link
                      href={`/projects/${schedule.project.id}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {schedule.project.name}
                    </Link>
                  </div>
                </div>
                {schedule.assignedTo && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">负责人</h4>
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">
                        {schedule.assignedTo}
                      </span>
                    </div>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="text-sm text-gray-500 space-y-1">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      创建时间:{' '}
                      {format(
                        new Date(schedule.createdAt),
                        'yyyy年MM月dd日 HH:mm',
                        { locale: zhCN }
                      )}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      更新时间:{' '}
                      {format(
                        new Date(schedule.updatedAt),
                        'yyyy年MM月dd日 HH:mm',
                        { locale: zhCN }
                      )}
                    </span>
                  </div>
                </div>

                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">当前状态</h4>
                  <div className={`text-2xl font-bold ${timeStatus.color}`}>
                    {timeStatus.text}
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">排期时长</h4>
                  <div className="text-lg font-bold text-blue-600">
                    {durationInfo.durationText}
                  </div>
                  <div className="text-sm text-gray-500">
                    {durationInfo.workDaysText}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 进度和时间信息 */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>完成进度</span>
              </CardTitle>
              <CardDescription>当前任务的完成情况</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">
                    当前进度
                  </span>
                  <span className="text-2xl font-bold text-gray-900">
                    {schedule.progress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full transition-all ${getProgressColor(schedule.progress)}`}
                    style={{ width: `${schedule.progress}%` }}
                  ></div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="p-2 bg-gray-50 rounded">
                    <div className="text-xs text-gray-500">0%</div>
                  </div>
                  <div className="p-2 bg-gray-50 rounded">
                    <div className="text-xs text-gray-500">25%</div>
                  </div>
                  <div className="p-2 bg-gray-50 rounded">
                    <div className="text-xs text-gray-500">50%</div>
                  </div>
                  <div className="p-2 bg-gray-50 rounded">
                    <div className="text-xs text-gray-500">75%</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Timer className="h-5 w-5" />
                <span>时间信息</span>
              </CardTitle>
              <CardDescription>排期的关键时间节点</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">开始时间</div>
                    <div className="text-sm text-gray-600">
                      {format(
                        new Date(schedule.startDate),
                        'yyyy年MM月dd日 EEEE',
                        { locale: zhCN }
                      )}
                    </div>
                  </div>
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">结束时间</div>
                    <div className="text-sm text-gray-600">
                      {format(
                        new Date(schedule.endDate),
                        'yyyy年MM月dd日 EEEE',
                        { locale: zhCN }
                      )}
                    </div>
                  </div>
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">预计用时</div>
                    <div className="text-sm text-gray-600">
                      {durationInfo.workDaysText}
                    </div>
                  </div>
                  <Timer className="h-5 w-5 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 项目状态信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="h-5 w-5" />
              <span>所属项目</span>
            </CardTitle>
            <CardDescription>排期所属项目的当前状态</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">
                  {schedule.project.name}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  项目ID: {schedule.project.id}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Badge
                  className={
                    schedule.project.status === 'active'
                      ? 'bg-blue-100 text-blue-800'
                      : schedule.project.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : schedule.project.status === 'planning'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                  }
                >
                  {schedule.project.status === 'active'
                    ? '进行中'
                    : schedule.project.status === 'completed'
                      ? '已完成'
                      : schedule.project.status === 'planning'
                        ? '规划中'
                        : '已取消'}
                </Badge>
                <Link href={`/projects/${schedule.project.id}`}>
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
            <CardDescription>常用的排期操作和快捷方式</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href={`/schedule/${schedule.id}/edit`}>
                <Button variant="outline" className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  编辑排期
                </Button>
              </Link>
              <Link href={`/projects/${schedule.project.id}`}>
                <Button variant="outline" className="w-full">
                  <Target className="h-4 w-4 mr-2" />
                  查看项目
                </Button>
              </Link>
              <Link href="/schedule">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  返回列表
                </Button>
              </Link>
              <Link href="/schedule/new">
                <Button variant="outline" className="w-full">
                  <Calendar className="h-4 w-4 mr-2" />
                  新建排期
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
