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
  Settings,
  User,
  Database,
  Shield,
  Bell,
  Palette,
  Globe,
  FileText,
  ChevronRight,
  Info,
  AlertTriangle,
} from 'lucide-react';

interface SystemInfo {
  version: string;
  nodeVersion: string;
  database: string;
  environment: string;
  lastBackup?: string;
}

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/login');
      return;
    }

    // Only allow admin access
    if (session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchSystemInfo();
  }, [session, status, router]);

  const fetchSystemInfo = async () => {
    try {
      const response = await fetch('/api/settings/system-info');
      if (response.ok) {
        const data = await response.json();
        setSystemInfo(data);
      }
    } catch (error) {
      console.error('Error fetching system info:', error);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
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

  if (!session || session.user.role !== 'admin') {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">访问受限</h1>
          <p className="text-gray-600 mb-6">只有管理员可以访问系统设置</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

  const settingsCategories = [
    {
      title: '用户管理',
      description: '管理用户账户、角色和权限',
      icon: User,
      href: '/team',
      color: 'text-blue-600',
      badge: null,
    },
    {
      title: '系统配置',
      description: '配置系统基本参数和设置',
      icon: Settings,
      href: '/settings/system',
      color: 'text-green-600',
      badge: null,
    },
    {
      title: '数据库管理',
      description: '数据库备份、恢复和维护',
      icon: Database,
      href: '/settings/database',
      color: 'text-purple-600',
      badge: '重要',
    },
    {
      title: '安全设置',
      description: '密码策略、访问控制和安全配置',
      icon: Shield,
      href: '/settings/security',
      color: 'text-red-600',
      badge: null,
    },
    {
      title: '通知设置',
      description: '配置邮件通知和系统提醒',
      icon: Bell,
      href: '/settings/notifications',
      color: 'text-yellow-600',
      badge: '新功能',
    },
    {
      title: '界面设置',
      description: '自定义系统外观和主题',
      icon: Palette,
      href: '/settings/appearance',
      color: 'text-pink-600',
      badge: null,
    },
    {
      title: '语言设置',
      description: '配置系统语言和地区设置',
      icon: Globe,
      href: '/settings/language',
      color: 'text-indigo-600',
      badge: null,
    },
    {
      title: '系统日志',
      description: '查看系统运行日志和审计记录',
      icon: FileText,
      href: '/settings/logs',
      color: 'text-gray-600',
      badge: null,
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">系统设置</h1>
            <p className="text-gray-600 mt-2">管理系统的配置和维护</p>
          </div>
          <div className="flex items-center space-x-2">
            <Badge
              variant="outline"
              className="text-green-600 border-green-600"
            >
              管理员权限
            </Badge>
          </div>
        </div>

        {/* 系统信息概览 */}
        {systemInfo && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Info className="h-5 w-5" />
                <span>系统信息</span>
              </CardTitle>
              <CardDescription>当前系统的运行状态和基本信息</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">系统版本</p>
                  <p className="font-medium">{systemInfo.version}</p>
                </div>
                <div>
                  <p className="text-gray-500">运行环境</p>
                  <p className="font-medium">{systemInfo.environment}</p>
                </div>
                <div>
                  <p className="text-gray-500">数据库</p>
                  <p className="font-medium">{systemInfo.database}</p>
                </div>
                <div>
                  <p className="text-gray-500">Node.js 版本</p>
                  <p className="font-medium">{systemInfo.nodeVersion}</p>
                </div>
              </div>
              {systemInfo.lastBackup && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-500">
                    最后备份时间:{' '}
                    {new Date(systemInfo.lastBackup).toLocaleString('zh-CN')}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 设置分类 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {settingsCategories.map((category, index) => (
            <Link key={index} href={category.href}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer group">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`p-2 rounded-lg bg-gray-50 group-hover:bg-gray-100 transition-colors`}
                    >
                      <category.icon className={`h-6 w-6 ${category.color}`} />
                    </div>
                    {category.badge && (
                      <Badge variant="secondary" className="text-xs">
                        {category.badge}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg flex items-center">
                    {category.title}
                    <ChevronRight className="h-4 w-4 ml-2 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-sm">
                    {category.description}
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* 重要提醒 */}
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800">系统维护提醒</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  建议定期进行数据备份，检查系统日志，并保持系统更新以确保安全性和稳定性。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
