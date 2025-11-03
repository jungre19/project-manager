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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  FileText,
  Search,
  Filter,
  Download,
  Trash2,
  RefreshCw,
  AlertTriangle,
  Info,
  CheckCircle,
  XCircle,
  Shield,
  Activity,
  Users,
  Database,
  Globe,
  Clock,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';

interface SystemLog {
  id: string;
  timestamp: string;
  level: 'debug' | 'info' | 'warning' | 'error' | 'security';
  category: string;
  message: string;
  userId?: string;
  userEmail?: string;
  ip: string;
  userAgent: string;
  metadata: Record<string, any>;
}

interface LogStats {
  total: number;
  byLevel: Record<string, number>;
  byCategory: Record<string, number>;
}

interface LogResponse {
  logs: SystemLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  stats: LogStats;
  levels: Record<string, { label: string; color: string; priority: number }>;
  categories: Record<string, string>;
}

export default function SystemLogsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('logs');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [stats, setStats] = useState<LogStats | null>(null);
  const [levels, setLevels] = useState<
    Record<string, { label: string; color: string; priority: number }>
  >({});
  const [categories, setCategories] = useState<Record<string, string>>({});

  // 过滤和分页状态
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // 详细查看状态
  const [selectedLog, setSelectedLog] = useState<SystemLog | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchLogs();
  }, [
    session,
    status,
    router,
    page,
    selectedLevel,
    selectedCategory,
    startDate,
    endDate,
  ]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(selectedLevel !== 'all' && { level: selectedLevel }),
        ...(selectedCategory !== 'all' && { category: selectedCategory }),
        ...(searchTerm && { search: searchTerm }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });

      const response = await fetch(`/api/settings/logs?${params}`);
      if (response.ok) {
        const data: LogResponse = await response.json();
        setLogs(data.logs);
        setStats(data.stats);
        setLevels(data.levels);
        setCategories(data.categories);
        setTotalPages(data.pagination.totalPages);
      } else {
        setMessage({ type: 'error', text: '获取日志失败' });
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      setMessage({ type: 'error', text: '获取日志失败' });
    } finally {
      setLoading(false);
      setFetchLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchLogs();
  };

  const handleRefresh = () => {
    fetchLogs();
  };

  const handleClearLogs = async () => {
    if (!confirm('确定要清空所有日志吗？此操作不可撤销。')) return;

    try {
      const response = await fetch('/api/settings/logs', { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: '日志已清空' });
        fetchLogs();
      } else {
        setMessage({ type: 'error', text: '清空日志失败' });
      }
    } catch (error) {
      console.error('Error clearing logs:', error);
      setMessage({ type: 'error', text: '清空日志失败' });
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'debug':
        return <Info className="h-4 w-4" />;
      case 'info':
        return <CheckCircle className="h-4 w-4" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'error':
        return <XCircle className="h-4 w-4" />;
      case 'security':
        return <Shield className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'user':
        return <Users className="h-4 w-4" />;
      case 'system':
        return <Database className="h-4 w-4" />;
      case 'api':
        return <Globe className="h-4 w-4" />;
      case 'project':
        return <FileText className="h-4 w-4" />;
      case 'auth':
        return <Shield className="h-4 w-4" />;
      case 'backup':
        return <Database className="h-4 w-4" />;
      case 'performance':
        return <Activity className="h-4 w-4" />;
      case 'security':
        return <Shield className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('zh-CN');
  };

  if (status === 'loading' || fetchLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-64 bg-gray-200 rounded animate-pulse"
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
          <p className="text-gray-600 mb-6">只有管理员可以访问系统日志</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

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
              <h1 className="text-3xl font-bold text-gray-900">系统日志</h1>
              <p className="text-gray-600 mt-1">查看和分析系统运行日志</p>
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
            className={`border-l-4 ${message.type === 'success' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                {message.type === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`font-medium ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}
                >
                  {message.text}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="logs" className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>日志列表</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>统计分析</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="logs" className="space-y-6">
            {/* 过滤器 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Filter className="h-5 w-5" />
                  <span>过滤器</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="search">搜索</Label>
                    <div className="relative">
                      <Input
                        id="search"
                        placeholder="搜索日志内容..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        className="absolute right-1 top-1"
                        onClick={handleSearch}
                      >
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="level">日志级别</Label>
                    <select
                      id="level"
                      value={selectedLevel}
                      onChange={e => setSelectedLevel(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">所有级别</option>
                      {Object.entries(levels).map(([value, config]) => (
                        <option key={value} value={value}>
                          {config.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">分类</Label>
                    <select
                      id="category"
                      value={selectedCategory}
                      onChange={e => setSelectedCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">所有分类</option>
                      {Object.entries(categories).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>操作</Label>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={loading}
                      >
                        <RefreshCw
                          className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                        />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClearLogs}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="startDate">开始日期</Label>
                    <Input
                      id="startDate"
                      type="datetime-local"
                      value={startDate}
                      onChange={e => setStartDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endDate">结束日期</Label>
                    <Input
                      id="endDate"
                      type="datetime-local"
                      value={endDate}
                      onChange={e => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 日志列表 */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>日志记录</span>
                    {stats && (
                      <Badge variant="outline">共 {stats.total} 条</Badge>
                    )}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {logs.map(log => (
                    <div
                      key={log.id}
                      className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => {
                        setSelectedLog(log);
                        setShowDetail(true);
                      }}
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`mt-1 ${levels[log.level]?.color || 'text-gray-600'}`}
                        >
                          {getLevelIcon(log.level)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Badge
                                variant="outline"
                                className={`${levels[log.level]?.color || 'text-gray-600'}`}
                              >
                                {levels[log.level]?.label || log.level}
                              </Badge>
                              <div className="flex items-center space-x-1 text-sm text-gray-500">
                                {getCategoryIcon(log.category)}
                                <span>
                                  {categories[log.category] || log.category}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Clock className="h-4 w-4" />
                              <span>{formatDate(log.timestamp)}</span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm text-gray-900">
                            {log.message}
                          </p>
                          <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                            {log.userEmail && (
                              <span>用户: {log.userEmail}</span>
                            )}
                            <span>IP: {log.ip}</span>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-6 border-t">
                    <div className="text-sm text-gray-500">
                      第 {page} 页，共 {totalPages} 页
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page - 1)}
                        disabled={page <= 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        上一页
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage(page + 1)}
                        disabled={page >= totalPages}
                      >
                        下一页
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            {/* 统计概览 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">
                    总日志数
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats?.total || 0}</div>
                </CardContent>
              </Card>

              {Object.entries(stats?.byLevel || {}).map(([level, count]) => (
                <Card key={level}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 flex items-center space-x-2">
                      {getLevelIcon(level)}
                      <span>{levels[level]?.label || level}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div
                      className={`text-2xl font-bold ${levels[level]?.color || 'text-gray-600'}`}
                    >
                      {count}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* 分类统计 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>分类统计</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(stats?.byCategory || {}).map(
                    ([category, count]) => (
                      <div
                        key={category}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          {getCategoryIcon(category)}
                          <span className="font-medium">
                            {categories[category] || category}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${stats ? (count / stats.total) * 100 : 0}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">
                            {count}
                          </span>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 日志详情弹窗 */}
        {showDetail && selectedLog && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">日志详情</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowDetail(false)}
                >
                  <XCircle className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      时间
                    </Label>
                    <p className="mt-1">{formatDate(selectedLog.timestamp)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      级别
                    </Label>
                    <p className="mt-1">
                      <Badge
                        className={`${levels[selectedLog.level]?.color || 'text-gray-600'}`}
                      >
                        {levels[selectedLog.level]?.label || selectedLog.level}
                      </Badge>
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      分类
                    </Label>
                    <p className="mt-1">
                      {getCategoryIcon(selectedLog.category)}
                      <span className="ml-2">
                        {categories[selectedLog.category] ||
                          selectedLog.category}
                      </span>
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      IP地址
                    </Label>
                    <p className="mt-1">{selectedLog.ip}</p>
                  </div>
                </div>

                {selectedLog.userEmail && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">
                      用户
                    </Label>
                    <p className="mt-1">{selectedLog.userEmail}</p>
                  </div>
                )}

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    消息
                  </Label>
                  <p className="mt-1">{selectedLog.message}</p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    用户代理
                  </Label>
                  <p className="mt-1 text-sm text-gray-600">
                    {selectedLog.userAgent}
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-gray-600">
                    元数据
                  </Label>
                  <pre className="mt-1 p-3 bg-gray-50 rounded text-sm overflow-x-auto">
                    {JSON.stringify(selectedLog.metadata, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
