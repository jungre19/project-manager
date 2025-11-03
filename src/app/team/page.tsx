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
  Users,
  Mail,
  Phone,
  Building,
  Briefcase,
  Star,
  UserX,
  UserCheck,
} from 'lucide-react';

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

export default function TeamPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [isActiveFilter, setIsActiveFilter] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [searchTerm, roleFilter, departmentFilter, isActiveFilter]);

  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (roleFilter) params.append('role', roleFilter);
      if (departmentFilter) params.append('department', departmentFilter);
      if (isActiveFilter !== '') params.append('isActive', isActiveFilter);

      const response = await fetch(`/api/users?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('确定要删除这个用户吗？此操作不可恢复。')) {
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setUsers(users.filter(u => u.id !== userId));
      } else {
        const error = await response.json();
        alert(error.error || '删除用户失败');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('删除用户失败');
    }
  };

  const getUserStats = () => {
    return {
      total: users.length,
      active: users.filter(u => u.isActive).length,
      inactive: users.filter(u => !u.isActive).length,
      admins: users.filter(u => u.role === 'admin').length,
      managers: users.filter(u => u.role === 'manager').length,
      members: users.filter(u => u.role === 'member').length,
    };
  };

  const stats = getUserStats();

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
            <h1 className="text-3xl font-bold text-gray-900">团队管理</h1>
            <p className="text-gray-600 mt-1">管理团队成员和项目分配</p>
          </div>
          <Link href="/users/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              新建用户
            </Button>
          </Link>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">总人数</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.total}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <UserCheck className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">活跃</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.active}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <UserX className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm text-gray-500">停用</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.inactive}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm text-gray-500">管理员</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.admins}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Briefcase className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-500">项目经理</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.managers}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">成员</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats.members}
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
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="搜索用户..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有角色</option>
                <option value="admin">管理员</option>
                <option value="manager">项目经理</option>
                <option value="member">成员</option>
              </select>
              <Input
                placeholder="部门筛选..."
                value={departmentFilter}
                onChange={e => setDepartmentFilter(e.target.value)}
              />
              <select
                value={isActiveFilter}
                onChange={e => setIsActiveFilter(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有状态</option>
                <option value="true">活跃</option>
                <option value="false">停用</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* 用户列表 */}
        {users.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-gray-400 mb-4">
                <Users className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                没有找到用户
              </h3>
              <p className="text-gray-600 text-center mb-6">
                {searchTerm ||
                roleFilter ||
                departmentFilter ||
                isActiveFilter !== ''
                  ? '尝试调整筛选条件'
                  : '创建第一个用户开始管理'}
              </p>
              {!searchTerm &&
                !roleFilter &&
                !departmentFilter &&
                isActiveFilter === '' && (
                  <Link href="/users/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      创建用户
                    </Button>
                  </Link>
                )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {users.map(user => (
              <Card
                key={user.id}
                className={`hover:shadow-lg transition-shadow ${!user.isActive ? 'opacity-60' : ''}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4 flex-1">
                      {/* 用户头像 */}
                      <div className="flex-shrink-0">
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
                      </div>

                      {/* 用户信息 */}
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {user.name}
                          </h3>
                          <Badge
                            className={
                              roleColors[user.role as keyof typeof roleColors]
                            }
                          >
                            {roleLabels[user.role as keyof typeof roleLabels]}
                          </Badge>
                          {!user.isActive && (
                            <Badge className="bg-gray-100 text-gray-800">
                              已停用
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4" />
                            <span>{user.email}</span>
                          </div>
                          {user.phone && (
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4" />
                              <span>{user.phone}</span>
                            </div>
                          )}
                          {(user.department || user.position) && (
                            <div className="flex items-center space-x-4">
                              {user.department && (
                                <div className="flex items-center space-x-2">
                                  <Building className="h-4 w-4" />
                                  <span>{user.department}</span>
                                </div>
                              )}
                              {user.position && (
                                <div className="flex items-center space-x-2">
                                  <Briefcase className="h-4 w-4" />
                                  <span>{user.position}</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {user.bio && (
                          <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                            {user.bio}
                          </p>
                        )}

                        {/* 项目参与统计 */}
                        <div className="flex items-center space-x-6 mt-3 text-sm">
                          <span className="text-gray-500">
                            参与{' '}
                            <strong>{user._count.projectMemberships}</strong>{' '}
                            个项目
                          </span>
                          <span className="text-gray-500">
                            创建{' '}
                            <strong>
                              {user._count.createdByRequirements +
                                user._count.createdBySchedules}
                            </strong>{' '}
                            个任务
                          </span>
                          <span className="text-gray-500">
                            分配{' '}
                            <strong>
                              {user._count.assignedToRequirements +
                                user._count.assignedToSchedules}
                            </strong>{' '}
                            个任务
                          </span>
                        </div>

                        {/* 参与的项目 */}
                        {user.projectMemberships.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              参与项目:
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {user.projectMemberships
                                .slice(0, 3)
                                .map(membership => (
                                  <Link
                                    key={membership.id}
                                    href={`/projects/${membership.project.id}`}
                                  >
                                    <Badge
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      <Badge
                                        className={`mr-1 ${memberRoleColors[membership.role as keyof typeof memberRoleColors]}`}
                                      >
                                        {
                                          memberRoleLabels[
                                            membership.role as keyof typeof memberRoleLabels
                                          ]
                                        }
                                      </Badge>
                                      {membership.project.name}
                                    </Badge>
                                  </Link>
                                ))}
                              {user.projectMemberships.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{user.projectMemberships.length - 3} 更多
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 操作按钮 */}
                    <div className="flex items-center space-x-2 ml-4">
                      <Link href={`/users/${user.id}`}>
                        <Button variant="ghost" size="sm">
                          查看详情
                        </Button>
                      </Link>
                      <Link href={`/users/${user.id}/edit`}>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
