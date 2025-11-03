'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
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
  Users,
  Target,
  Calendar,
  FileText,
  Plus,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  totalRequirements: number;
  completedRequirements: number;
  totalSchedules: number;
  upcomingDeadlines: number;
  totalUsers: number;
}

interface RecentActivity {
  id: string;
  type: 'project' | 'requirement' | 'schedule';
  title: string;
  status: string;
  createdAt: string;
  project?: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
      return;
    }

    fetchDashboardData();
  }, [session, status, router]);

  const fetchDashboardData = async () => {
    try {
      setError(null);

      // Fetch dashboard stats
      const statsResponse = await fetch('/api/dashboard/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        console.log('Stats data:', statsData);
        setStats(statsData);
      } else {
        throw new Error(`Stats API failed: ${statsResponse.status}`);
      }

      // Fetch recent activities
      const activitiesResponse = await fetch('/api/dashboard/activities');
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json();
        console.log('Activities data:', activitiesData);
        setRecentActivities(activitiesData);
      } else {
        throw new Error(`Activities API failed: ${activitiesResponse.status}`);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(
        error instanceof Error ? error.message : 'Unknown error occurred'
      );
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-32 bg-gray-200 rounded animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  const statusColors = {
    planning: 'bg-yellow-100 text-yellow-800',
    active: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    pending: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      planning: '规划中',
      active: '进行中',
      completed: '已完成',
      pending: '待处理',
      in_progress: '进行中',
      cancelled: '已取消',
    };
    return labels[status] || status;
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 mr-2" />
              <span>
                <strong>错误：</strong> {error}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setError(null);
                fetchDashboardData();
              }}
            >
              重试
            </Button>
          </div>
        )}

        {/* 欢迎区域 */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              欢迎回来，{session?.user?.name}！
            </h1>
            <p className="text-gray-600 mt-2">
              这是您的项目管理工作台，查看概览和快速操作
            </p>
          </div>
          <div className="flex space-x-3">
            <Link href="/projects/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                新建项目
              </Button>
            </Link>
            <Link href="/requirements/new">
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                新建需求
              </Button>
            </Link>
          </div>
        </div>

        {/* 统计卡片 */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <FileText className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      总项目数
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.totalProjects}
                    </p>
                    <p className="text-sm text-green-600">
                      {stats.activeProjects} 个进行中
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Target className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      需求总数
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.totalRequirements}
                    </p>
                    <p className="text-sm text-green-600">
                      {stats.completedRequirements} 个已完成
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-8 w-8 text-purple-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      排期任务
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {stats.totalSchedules}
                    </p>
                    <p className="text-sm text-orange-600">
                      {stats.upcomingDeadlines} 个即将到期
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {session?.user?.role === 'admin' && (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center space-x-2">
                    <Users className="h-8 w-8 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-600">
                        团队成员
                      </p>
                      <p className="text-3xl font-bold text-gray-900">
                        {stats.totalUsers}
                      </p>
                      <p className="text-sm text-blue-600">活跃成员</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* 快速操作和最近活动 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 快速操作 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>快速操作</span>
              </CardTitle>
              <CardDescription>常用功能快速入口</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/projects">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  查看所有项目
                </Button>
              </Link>
              <Link href="/requirements">
                <Button variant="outline" className="w-full justify-start">
                  <Target className="h-4 w-4 mr-2" />
                  管理需求
                </Button>
              </Link>
              <Link href="/schedule">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  查看排期
                </Button>
              </Link>
              {session?.user?.role === 'admin' && (
                <Link href="/team">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    团队管理
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* 最近活动 */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>最近活动</span>
              </CardTitle>
              <CardDescription>系统最新动态</CardDescription>
            </CardHeader>
            <CardContent>
              {recentActivities.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  暂无最近活动
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivities.slice(0, 10).map(activity => (
                    <div
                      key={activity.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        {activity.type === 'project' && (
                          <FileText className="h-4 w-4 text-blue-600" />
                        )}
                        {activity.type === 'requirement' && (
                          <Target className="h-4 w-4 text-green-600" />
                        )}
                        {activity.type === 'schedule' && (
                          <Calendar className="h-4 w-4 text-purple-600" />
                        )}
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {activity.title}
                          </h4>
                          {activity.project && (
                            <p className="text-sm text-gray-600">
                              项目: {activity.project}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={
                            statusColors[
                              activity.status as keyof typeof statusColors
                            ]
                          }
                        >
                          {getStatusLabel(activity.status)}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(activity.createdAt).toLocaleDateString(
                            'zh-CN'
                          )}
                        </span>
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
