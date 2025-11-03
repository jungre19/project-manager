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
import { Progress } from '@/components/ui/progress';
import {
  ArrowLeft,
  Database,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  AlertCircle,
  CheckCircle,
  Clock,
  HardDrive,
  FileText,
  Users,
} from 'lucide-react';

interface DatabaseStats {
  totalSize: string;
  recordCounts: {
    users: number;
    projects: number;
    requirements: number;
    schedules: number;
  };
  lastBackup?: string;
  lastOptimization?: string;
  status: 'healthy' | 'warning' | 'error';
}

interface BackupHistory {
  id: string;
  filename: string;
  size: string;
  createdAt: string;
  status: 'completed' | 'failed' | 'in_progress';
}

export default function DatabaseSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [backupHistory, setBackupHistory] = useState<BackupHistory[]>([]);
  const [message, setMessage] = useState<{
    type: 'success' | 'error' | 'warning';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchDatabaseStats();
    fetchBackupHistory();
  }, [session, status, router]);

  const fetchDatabaseStats = async () => {
    try {
      const response = await fetch('/api/settings/database/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching database stats:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchBackupHistory = async () => {
    try {
      const response = await fetch('/api/settings/database/backups');
      if (response.ok) {
        const data = await response.json();
        setBackupHistory(data);
      }
    } catch (error) {
      console.error('Error fetching backup history:', error);
    }
  };

  const handleCreateBackup = async () => {
    if (!confirm('确定要创建数据库备份吗？这可能需要一些时间。')) return;

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings/database/backup', {
        method: 'POST',
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '数据库备份创建成功' });
        fetchBackupHistory();
        fetchDatabaseStats();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '备份创建失败' });
      }
    } catch (error) {
      console.error('Error creating backup:', error);
      setMessage({ type: 'error', text: '备份创建失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizeDatabase = async () => {
    if (!confirm('确定要优化数据库吗？此操作将清理无用数据并优化性能。'))
      return;

    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings/database/optimize', {
        method: 'POST',
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '数据库优化完成' });
        fetchDatabaseStats();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '数据库优化失败' });
      }
    } catch (error) {
      console.error('Error optimizing database:', error);
      setMessage({ type: 'error', text: '数据库优化失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadBackup = async (backupId: string) => {
    try {
      const response = await fetch(
        `/api/settings/database/backups/${backupId}/download`
      );
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-${new Date().toISOString().split('T')[0]}.db`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        setMessage({ type: 'error', text: '备份下载失败' });
      }
    } catch (error) {
      console.error('Error downloading backup:', error);
      setMessage({ type: 'error', text: '备份下载失败' });
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    if (!confirm('确定要删除这个备份吗？此操作不可恢复。')) return;

    try {
      const response = await fetch(
        `/api/settings/database/backups/${backupId}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        setMessage({ type: 'success', text: '备份已删除' });
        fetchBackupHistory();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '备份删除失败' });
      }
    } catch (error) {
      console.error('Error deleting backup:', error);
      setMessage({ type: 'error', text: '备份删除失败' });
    }
  };

  if (status === 'loading' || fetchLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-48 bg-gray-200 rounded animate-pulse"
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
          <p className="text-gray-600 mb-6">只有管理员可以访问数据库管理</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'healthy':
        return '健康';
      case 'warning':
        return '警告';
      case 'error':
        return '错误';
      default:
        return '未知';
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/settings">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">数据库管理</h1>
              <p className="text-gray-600 mt-1">管理数据库备份、优化和维护</p>
            </div>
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

        {message && (
          <Card
            className={`border-l-4 ${
              message.type === 'success'
                ? 'border-green-500 bg-green-50'
                : message.type === 'warning'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-red-500 bg-red-50'
            }`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                {message.type === 'success' && (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
                {message.type === 'warning' && (
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                )}
                {message.type === 'error' && (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`font-medium ${
                    message.type === 'success'
                      ? 'text-green-800'
                      : message.type === 'warning'
                        ? 'text-yellow-800'
                        : 'text-red-800'
                  }`}
                >
                  {message.text}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {stats && (
          <>
            {/* 数据库状态概览 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Database className="h-5 w-5" />
                    <span>数据库状态</span>
                  </div>
                  <Badge className={getStatusColor(stats.status)}>
                    {getStatusLabel(stats.status)}
                  </Badge>
                </CardTitle>
                <CardDescription>
                  当前数据库的运行状态和基本信息
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="flex items-center space-x-3">
                    <HardDrive className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-sm text-gray-500">数据库大小</p>
                      <p className="text-lg font-bold">{stats.totalSize}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="text-sm text-gray-500">用户数量</p>
                      <p className="text-lg font-bold">
                        {stats.recordCounts.users}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FileText className="h-8 w-8 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-500">项目数量</p>
                      <p className="text-lg font-bold">
                        {stats.recordCounts.projects}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-8 w-8 text-orange-600" />
                    <div>
                      <p className="text-sm text-gray-500">最后备份</p>
                      <p className="text-sm font-bold">
                        {stats.lastBackup
                          ? new Date(stats.lastBackup).toLocaleDateString(
                              'zh-CN'
                            )
                          : '从未备份'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div className="p-3 bg-gray-50 rounded">
                    <span className="text-gray-500">需求数量: </span>
                    <span className="font-medium">
                      {stats.recordCounts.requirements}
                    </span>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <span className="text-gray-500">排期数量: </span>
                    <span className="font-medium">
                      {stats.recordCounts.schedules}
                    </span>
                  </div>
                  <div className="p-3 bg-gray-50 rounded">
                    <span className="text-gray-500">最后优化: </span>
                    <span className="font-medium">
                      {stats.lastOptimization
                        ? new Date(stats.lastOptimization).toLocaleDateString(
                            'zh-CN'
                          )
                        : '从未优化'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 数据库操作 */}
            <Card>
              <CardHeader>
                <CardTitle>数据库操作</CardTitle>
                <CardDescription>执行数据库维护和备份操作</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button
                    onClick={handleCreateBackup}
                    disabled={loading}
                    className="flex items-center space-x-2"
                  >
                    <Download className="h-4 w-4" />
                    <span>{loading ? '备份中...' : '创建备份'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleOptimizeDatabase}
                    disabled={loading}
                    className="flex items-center space-x-2"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>{loading ? '优化中...' : '优化数据库'}</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setMessage({
                        type: 'warning',
                        text: '恢复功能正在开发中',
                      })
                    }
                    className="flex items-center space-x-2"
                  >
                    <Upload className="h-4 w-4" />
                    <span>恢复备份</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 备份历史 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>备份历史</span>
                  <Badge variant="secondary">
                    {backupHistory.length} 个备份
                  </Badge>
                </CardTitle>
                <CardDescription>查看和管理数据库备份文件</CardDescription>
              </CardHeader>
              <CardContent>
                {backupHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Database className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>暂无备份记录</p>
                    <p className="text-sm mt-2">创建您的第一个数据库备份</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {backupHistory.map(backup => (
                      <div
                        key={backup.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              backup.status === 'completed'
                                ? 'bg-green-500'
                                : backup.status === 'in_progress'
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            }`}
                          />
                          <div>
                            <h4 className="font-medium">{backup.filename}</h4>
                            <p className="text-sm text-gray-500">
                              {new Date(backup.createdAt).toLocaleString(
                                'zh-CN'
                              )}{' '}
                              • {backup.size}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadBackup(backup.id)}
                            disabled={backup.status !== 'completed'}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBackup(backup.id)}
                            disabled={backup.status !== 'completed'}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </Layout>
  );
}
