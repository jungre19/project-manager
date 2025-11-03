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
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Target, Users, Filter } from 'lucide-react';
import {
  format,
  addDays,
  differenceInDays,
  startOfDay,
  isWithinInterval,
} from 'date-fns';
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
  planned: 'bg-purple-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  cancelled: 'bg-red-500',
};

const priorityColors = {
  low: 'border-gray-400',
  medium: 'border-blue-400',
  high: 'border-orange-400',
  urgent: 'border-red-400',
};

const statusLabels = {
  planned: '已计划',
  in_progress: '进行中',
  completed: '已完成',
  cancelled: '已取消',
};

export default function GanttPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchSchedules();
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchSchedules();
  }, [projectFilter, statusFilter]);

  const fetchSchedules = async () => {
    try {
      const params = new URLSearchParams();
      if (projectFilter) params.append('projectId', projectFilter);
      if (statusFilter) params.append('status', statusFilter);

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

  // 计算甘特图的时间范围
  const getDateRange = () => {
    if (schedules.length === 0) {
      const now = new Date();
      return {
        start: addDays(now, -7),
        end: addDays(now, 30),
      };
    }

    const allDates = schedules.flatMap(s => [
      new Date(s.startDate),
      new Date(s.endDate),
    ]);

    const minDate = new Date(Math.min(...allDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allDates.map(d => d.getTime())));

    return {
      start: addDays(minDate, -7),
      end: addDays(maxDate, 7),
    };
  };

  const dateRange = getDateRange();
  const totalDays = differenceInDays(dateRange.end, dateRange.start) + 1;

  // 生成月份标记
  const generateMonthMarkers = () => {
    const markers = [];
    let currentDate = startOfDay(dateRange.start);

    while (currentDate <= dateRange.end) {
      if (currentDate.getDate() === 1) {
        markers.push({
          date: new Date(currentDate),
          label: format(currentDate, 'yyyy年MM月', { locale: zhCN }),
        });
      }
      currentDate = addDays(currentDate, 1);
    }

    return markers;
  };

  // 生成日期标记
  const generateDateMarkers = () => {
    const markers = [];
    let currentDate = startOfDay(dateRange.start);

    while (currentDate <= dateRange.end) {
      markers.push(new Date(currentDate));
      currentDate = addDays(currentDate, 1);
    }

    return markers;
  };

  const monthMarkers = generateMonthMarkers();
  const dateMarkers = generateDateMarkers();

  // 计算位置和宽度
  const calculatePosition = (date: string) => {
    const daysFromStart = differenceInDays(new Date(date), dateRange.start);
    return (daysFromStart / totalDays) * 100;
  };

  const calculateWidth = (startDate: string, endDate: string) => {
    const startDays = differenceInDays(new Date(startDate), dateRange.start);
    const endDays = differenceInDays(new Date(endDate), dateRange.start);
    return ((endDays - startDays + 1) / totalDays) * 100;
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
          <div className="flex items-center space-x-4">
            <Link href="/schedule">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">甘特图</h1>
              <p className="text-gray-600 mt-1">项目排期时间线视图</p>
            </div>
          </div>
        </div>

        {/* 筛选器 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>筛选器</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <select
                value={projectFilter}
                onChange={e => setProjectFilter(e.target.value)}
                className="flex h-10 w-48 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                className="flex h-10 w-32 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">所有状态</option>
                <option value="planned">已计划</option>
                <option value="in_progress">进行中</option>
                <option value="completed">已完成</option>
                <option value="cancelled">已取消</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* 统计信息 */}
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
                    {schedules.filter(s => s.status === 'in_progress').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-green-600" />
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
                <Users className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-500">项目数</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {new Set(schedules.map(s => s.projectId)).size}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 甘特图 */}
        {schedules.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div className="text-gray-400 mb-4">
                <Calendar className="h-12 w-12" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                暂无排期数据
              </h3>
              <p className="text-gray-600 text-center mb-6">
                {projectFilter || statusFilter
                  ? '尝试调整筛选条件'
                  : '创建第一个排期开始使用甘特图'}
              </p>
              {!projectFilter && !statusFilter && (
                <Link href="/schedule/new">
                  <Button>
                    <Calendar className="h-4 w-4 mr-2" />
                    创建排期
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-6">
              <div className="overflow-x-auto">
                <div className="min-w-max">
                  {/* 时间轴头部 */}
                  <div className="border-b-2 border-gray-200 pb-2 mb-4">
                    <div className="h-8">
                      {monthMarkers.map((marker, index) => (
                        <div
                          key={index}
                          className="absolute text-xs font-medium text-gray-600"
                          style={{
                            left: `${calculatePosition(marker.date.toISOString())}%`,
                            top: '0',
                          }}
                        >
                          {marker.label}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1 mt-6">
                      {dateMarkers
                        .filter((_, index) => index % 7 === 0)
                        .map((date, index) => (
                          <div
                            key={index}
                            className="text-xs text-gray-500 text-center"
                          >
                            {format(date, 'MM/dd')}
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* 排期条 */}
                  <div className="space-y-3">
                    {schedules.map(schedule => (
                      <div key={schedule.id} className="relative h-12">
                        {/* 排期名称 */}
                        <div className="absolute left-0 w-48 pr-2 text-sm font-medium text-gray-900 truncate">
                          <Link
                            href={`/schedule/${schedule.id}`}
                            className="hover:text-blue-600"
                          >
                            {schedule.title}
                          </Link>
                          <div className="text-xs text-gray-500">
                            {schedule.project.name}
                          </div>
                        </div>

                        {/* 时间条 */}
                        <div
                          className="absolute h-8 rounded-md border-l-4 border-r border-t border-b flex items-center px-2 text-xs text-white font-medium shadow-sm"
                          style={{
                            left: `${calculatePosition(schedule.startDate)}%`,
                            width: `${calculateWidth(schedule.startDate, schedule.endDate)}%`,
                            marginLeft: '200px',
                            backgroundColor:
                              statusColors[
                                schedule.status as keyof typeof statusColors
                              ],
                            borderColor:
                              priorityColors[
                                schedule.priority as keyof typeof priorityColors
                              ],
                            minWidth: '60px',
                          }}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="truncate">
                              {
                                statusLabels[
                                  schedule.status as keyof typeof statusLabels
                                ]
                              }
                            </span>
                            <span className="ml-2 flex-shrink-0">
                              {schedule.progress}%
                            </span>
                          </div>
                        </div>

                        {/* 进度条 */}
                        <div
                          className="absolute h-1 bg-green-400 rounded-full"
                          style={{
                            left: `${calculatePosition(schedule.startDate)}%`,
                            width: `${calculateWidth(schedule.startDate, schedule.endDate) * (schedule.progress / 100)}%`,
                            marginLeft: '200px',
                            top: '28px',
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* 今日标记线 */}
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-red-500"
                    style={{
                      left: `${calculatePosition(new Date().toISOString())}%`,
                      marginLeft: '200px',
                    }}
                  >
                    <div className="relative -top-2">
                      <div className="absolute -left-2 text-xs bg-red-500 text-white px-1 rounded">
                        今日
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 图例 */}
        <Card>
          <CardHeader>
            <CardTitle>图例</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">状态颜色</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-purple-500 rounded"></div>
                    <span className="text-sm">已计划</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <span className="text-sm">进行中</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span className="text-sm">已完成</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-red-500 rounded"></div>
                    <span className="text-sm">已取消</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-3">优先级边框</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-gray-400 rounded"></div>
                    <span className="text-sm">低优先级</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-blue-400 rounded"></div>
                    <span className="text-sm">中优先级</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-orange-400 rounded"></div>
                    <span className="text-sm">高优先级</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-red-400 rounded"></div>
                    <span className="text-sm">紧急</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
