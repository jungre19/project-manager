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
  Mail,
  Phone,
  Building,
  Briefcase,
  Calendar,
  UserCheck,
  UserX,
  Users,
  Target,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  phone: string | null;
  department: string | null;
  position: string | null;
  bio: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  projectMemberships: Array<{
    id: string;
    role: string;
    joinedAt: string;
    project: {
      id: string;
      name: string;
      status: string;
      description: string | null;
    };
  }>;
  createdByRequirements: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    createdAt: string;
    project: {
      id: string;
      name: string;
    };
  }>;
  assignedToRequirements: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    createdAt: string;
    project: {
      id: string;
      name: string;
    };
  }>;
  assignedToSchedules: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    startDate: string;
    endDate: string;
    progress: number;
    project: {
      id: string;
      name: string;
    };
  }>;
  _count: {
    projectMemberships: number;
    createdByRequirements: number;
    assignedToRequirements: number;
    createdBySchedules: number;
    assignedToSchedules: number;
  };
}

const roleColors = {
  admin: 'bg-red-100 text-red-800',
  manager: 'bg-blue-100 text-blue-800',
  member: 'bg-green-100 text-green-800',
};

const roleLabels = {
  admin: '管理员',
  manager: '项目经理',
  member: '成员',
};

const memberRoleColors = {
  owner: 'bg-purple-100 text-purple-800',
  manager: 'bg-blue-100 text-blue-800',
  member: 'bg-gray-100 text-gray-800',
};

const memberRoleLabels = {
  owner: '负责人',
  manager: '管理员',
  member: '成员',
};

const statusColors = {
  planning: 'bg-yellow-100 text-yellow-800',
  active: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const priorityColors = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  urgent: 'bg-red-100 text-red-800',
};

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      fetchUser();
    }
  }, [params.id]);

  const fetchUser = async () => {
    try {
      const response = await fetch(`/api/users/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else {
        console.error('Failed to fetch user');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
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

  if (!user) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">用户未找到</h1>
          <p className="text-gray-600 mb-6">您查找的用户可能已被删除或不存在</p>
          <Link href="/team">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回团队列表
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/team">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div className="flex items-center space-x-3">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
                  <Users className="h-6 w-6 text-gray-600" />
                </div>
              )}
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user.name}
                </h1>
                <p className="text-gray-600 mt-1">用户详情和活动记录</p>
              </div>
            </div>
          </div>
          <Link href={`/users/${user.id}/edit`}>
            <Button>
              <Edit className="h-4 w-4 mr-2" />
              编辑用户
            </Button>
          </Link>
        </div>

        {/* 用户基本信息 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>基本信息</CardTitle>
              <div className="flex items-center space-x-2">
                <Badge
                  className={roleColors[user.role as keyof typeof roleColors]}
                >
                  {roleLabels[user.role as keyof typeof roleLabels]}
                </Badge>
                <Badge
                  className={
                    user.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }
                >
                  {user.isActive ? '活跃' : '停用'}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">邮箱</h4>
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600">{user.email}</span>
                    </div>
                  </div>
                  {user.phone && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">电话</h4>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600">{user.phone}</span>
                      </div>
                    </div>
                  )}
                </div>
                {(user.department || user.position) && (
                  <div className="grid grid-cols-2 gap-4">
                    {user.department && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">部门</h4>
                        <div className="flex items-center space-x-2">
                          <Building className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-600">
                            {user.department}
                          </span>
                        </div>
                      </div>
                    )}
                    {user.position && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-1">职位</h4>
                        <div className="flex items-center space-x-2">
                          <Briefcase className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-600">{user.position}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {user.bio && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">个人简介</h4>
                    <p className="text-gray-600 whitespace-pre-wrap">
                      {user.bio}
                    </p>
                  </div>
                )}
              </div>
              <div className="space-y-4">
                <div className="text-sm text-gray-500 space-y-1">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      加入时间:{' '}
                      {format(new Date(user.createdAt), 'yyyy年MM月dd日', {
                        locale: zhCN,
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      更新时间:{' '}
                      {format(
                        new Date(user.updatedAt),
                        'yyyy年MM月dd日 HH:mm',
                        { locale: zhCN }
                      )}
                    </span>
                  </div>
                </div>

                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">账户状态</h4>
                  <div
                    className={`text-lg font-bold ${user.isActive ? 'text-green-600' : 'text-gray-600'}`}
                  >
                    {user.isActive ? '活跃' : '已停用'}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 活动统计 */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">参与项目</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {user._count.projectMemberships}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">创建任务</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {user._count.createdByRequirements +
                      user._count.createdBySchedules}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5 text-orange-600" />
                <div>
                  <p className="text-sm text-gray-500">分配任务</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {user._count.assignedToRequirements +
                      user._count.assignedToSchedules}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <CalendarIcon className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-500">活跃天数</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {Math.floor(
                      (Date.now() - new Date(user.createdAt).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 参与的项目 */}
        {user.projectMemberships.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>参与项目</span>
              </CardTitle>
              <CardDescription>用户参与的所有项目</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {user.projectMemberships.map(membership => (
                  <div key={membership.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {membership.project.name}
                        </h4>
                        {membership.project.description && (
                          <p className="text-sm text-gray-600 line-clamp-1">
                            {membership.project.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={
                            statusColors[
                              membership.project
                                .status as keyof typeof statusColors
                            ]
                          }
                        >
                          {membership.project.status === 'planning'
                            ? '规划中'
                            : membership.project.status === 'active'
                              ? '进行中'
                              : membership.project.status === 'completed'
                                ? '已完成'
                                : '已取消'}
                        </Badge>
                        <Badge
                          className={
                            memberRoleColors[
                              membership.role as keyof typeof memberRoleColors
                            ]
                          }
                        >
                          {
                            memberRoleLabels[
                              membership.role as keyof typeof memberRoleLabels
                            ]
                          }
                        </Badge>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      加入时间:{' '}
                      {format(new Date(membership.joinedAt), 'yyyy年MM月dd日', {
                        locale: zhCN,
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 最近的任务 */}
        {(user.assignedToRequirements.length > 0 ||
          user.assignedToSchedules.length > 0) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>最近任务</span>
              </CardTitle>
              <CardDescription>用户最近分配的需求和排期</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {user.assignedToRequirements.slice(0, 5).map(requirement => (
                  <div
                    key={requirement.id}
                    className="border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {requirement.title}
                        </h4>
                        <p className="text-sm text-gray-600">
                          项目: {requirement.project.name}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={
                            statusColors[
                              requirement.status as keyof typeof statusColors
                            ]
                          }
                        >
                          {requirement.status === 'pending'
                            ? '待处理'
                            : requirement.status === 'in_progress'
                              ? '进行中'
                              : requirement.status === 'completed'
                                ? '已完成'
                                : '已拒绝'}
                        </Badge>
                        <Badge
                          className={
                            priorityColors[
                              requirement.priority as keyof typeof priorityColors
                            ]
                          }
                        >
                          {requirement.priority === 'low'
                            ? '低'
                            : requirement.priority === 'medium'
                              ? '中'
                              : requirement.priority === 'high'
                                ? '高'
                                : '紧急'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
                {user.assignedToSchedules.slice(0, 5).map(schedule => (
                  <div
                    key={schedule.id}
                    className="border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {schedule.title}
                        </h4>
                        <p className="text-sm text-gray-600">
                          项目: {schedule.project.name}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge
                          className={
                            statusColors[
                              schedule.status as keyof typeof statusColors
                            ]
                          }
                        >
                          {schedule.status === 'planned'
                            ? '已计划'
                            : schedule.status === 'in_progress'
                              ? '进行中'
                              : schedule.status === 'completed'
                                ? '已完成'
                                : '已取消'}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {schedule.progress}% 完成
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 快速操作 */}
        <Card>
          <CardHeader>
            <CardTitle>快速操作</CardTitle>
            <CardDescription>常用的用户管理操作</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Link href={`/users/${user.id}/edit`}>
                <Button variant="outline" className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  编辑用户
                </Button>
              </Link>
              <Button variant="outline" className="w-full" disabled>
                <Users className="h-4 w-4 mr-2" />
                分配项目
              </Button>
              <Link href="/team">
                <Button variant="outline" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  返回列表
                </Button>
              </Link>
              <Link href="/users/new">
                <Button variant="outline" className="w-full">
                  <Users className="h-4 w-4 mr-2" />
                  新建用户
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
