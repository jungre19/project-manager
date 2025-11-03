import { NextRequest, NextResponse } from 'next/server';

// 模拟系统日志数据
const mockSystemLogs = [
  {
    id: '1',
    timestamp: new Date('2024-01-15T10:30:00Z').toISOString(),
    level: 'info',
    category: 'user',
    message: '用户登录成功',
    userId: 'user1',
    userEmail: 'admin@example.com',
    ip: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    metadata: {
      action: 'login',
      sessionId: 'sess_123456',
    },
  },
  {
    id: '2',
    timestamp: new Date('2024-01-15T10:25:00Z').toISOString(),
    level: 'warning',
    category: 'system',
    message: '数据库连接池使用率较高',
    userId: null,
    userEmail: null,
    ip: 'localhost',
    userAgent: 'System',
    metadata: {
      component: 'database',
      usage: '85%',
      threshold: '80%',
    },
  },
  {
    id: '3',
    timestamp: new Date('2024-01-15T10:20:00Z').toISOString(),
    level: 'error',
    category: 'api',
    message: 'API请求失败：获取项目详情',
    userId: 'user2',
    userEmail: 'manager@example.com',
    ip: '192.168.1.101',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    metadata: {
      endpoint: '/api/projects/123',
      method: 'GET',
      statusCode: 404,
      error: 'Project not found',
    },
  },
  {
    id: '4',
    timestamp: new Date('2024-01-15T10:15:00Z').toISOString(),
    level: 'info',
    category: 'project',
    message: '创建新项目',
    userId: 'user2',
    userEmail: 'manager@example.com',
    ip: '192.168.1.101',
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    metadata: {
      projectId: 'proj_456',
      projectName: '新项目测试',
      action: 'create',
    },
  },
  {
    id: '5',
    timestamp: new Date('2024-01-15T10:10:00Z').toISOString(),
    level: 'security',
    category: 'auth',
    message: '多次登录失败',
    userId: null,
    userEmail: 'unknown@example.com',
    ip: '192.168.1.200',
    userAgent: 'Mozilla/5.0 (compatible; Bot/1.0)',
    metadata: {
      attemptCount: 5,
      reason: 'invalid_credentials',
      blocked: true,
    },
  },
  {
    id: '6',
    timestamp: new Date('2024-01-15T10:05:00Z').toISOString(),
    level: 'info',
    category: 'backup',
    message: '数据库备份完成',
    userId: null,
    userEmail: null,
    ip: 'localhost',
    userAgent: 'System',
    metadata: {
      backupType: 'automated',
      fileSize: '2.5MB',
      duration: '3s',
      filename: 'backup-2024-01-15.db',
    },
  },
  {
    id: '7',
    timestamp: new Date('2024-01-15T10:00:00Z').toISOString(),
    level: 'debug',
    category: 'api',
    message: 'API请求处理',
    userId: 'user1',
    userEmail: 'admin@example.com',
    ip: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    metadata: {
      endpoint: '/api/dashboard',
      method: 'GET',
      responseTime: '120ms',
      statusCode: 200,
    },
  },
  {
    id: '8',
    timestamp: new Date('2024-01-15T09:55:00Z').toISOString(),
    level: 'warning',
    category: 'performance',
    message: 'API响应时间较长',
    userId: null,
    userEmail: null,
    ip: 'localhost',
    userAgent: 'System',
    metadata: {
      endpoint: '/api/reports/generate',
      responseTime: '5000ms',
      threshold: '2000ms',
    },
  },
];

// 日志级别配置
const LOG_LEVELS = {
  debug: { label: '调试', color: 'text-gray-600', priority: 1 },
  info: { label: '信息', color: 'text-blue-600', priority: 2 },
  warning: { label: '警告', color: 'text-yellow-600', priority: 3 },
  error: { label: '错误', color: 'text-red-600', priority: 4 },
  security: { label: '安全', color: 'text-purple-600', priority: 5 },
};

// 日志分类配置
const LOG_CATEGORIES = {
  user: '用户操作',
  system: '系统',
  api: 'API',
  project: '项目',
  auth: '认证',
  backup: '备份',
  performance: '性能',
  security: '安全',
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // 获取查询参数
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const level = searchParams.get('level');
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // 过滤日志
    let filteredLogs = [...mockSystemLogs];

    // 按级别过滤
    if (level && level !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.level === level);
    }

    // 按分类过滤
    if (category && category !== 'all') {
      filteredLogs = filteredLogs.filter(log => log.category === category);
    }

    // 搜索过滤
    if (search) {
      const searchLower = search.toLowerCase();
      filteredLogs = filteredLogs.filter(
        log =>
          log.message.toLowerCase().includes(searchLower) ||
          log.userEmail?.toLowerCase().includes(searchLower) ||
          log.ip.includes(search)
      );
    }

    // 日期范围过滤
    if (startDate) {
      const start = new Date(startDate);
      filteredLogs = filteredLogs.filter(
        log => new Date(log.timestamp) >= start
      );
    }

    if (endDate) {
      const end = new Date(endDate);
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= end);
    }

    // 按时间倒序排序
    filteredLogs.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    // 分页
    const total = filteredLogs.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const logs = filteredLogs.slice(startIndex, endIndex);

    // 统计信息
    const stats = {
      total,
      byLevel: {} as Record<string, number>,
      byCategory: {} as Record<string, number>,
    };

    Object.keys(LOG_LEVELS).forEach(level => {
      stats.byLevel[level] = mockSystemLogs.filter(
        log => log.level === level
      ).length;
    });

    Object.keys(LOG_CATEGORIES).forEach(category => {
      stats.byCategory[category] = mockSystemLogs.filter(
        log => log.category === category
      ).length;
    });

    return NextResponse.json({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: endIndex < total,
        hasPrev: page > 1,
      },
      stats,
      levels: LOG_LEVELS,
      categories: LOG_CATEGORIES,
    });
  } catch (error) {
    console.error('Error fetching system logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch system logs' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const beforeDate = searchParams.get('beforeDate');
    const level = searchParams.get('level');
    const category = searchParams.get('category');

    // 在实际应用中，这里应该从数据库中删除日志记录
    // 这里只是模拟删除操作

    let deletedCount = 0;
    if (beforeDate) {
      // 删除指定日期之前的日志
      const cutoffDate = new Date(beforeDate);
      deletedCount = mockSystemLogs.filter(
        log => new Date(log.timestamp) < cutoffDate
      ).length;
    } else if (level) {
      // 删除指定级别的日志
      deletedCount = mockSystemLogs.filter(log => log.level === level).length;
    } else if (category) {
      // 删除指定分类的日志
      deletedCount = mockSystemLogs.filter(
        log => log.category === category
      ).length;
    } else {
      // 清空所有日志
      deletedCount = mockSystemLogs.length;
    }

    console.log(`Deleted ${deletedCount} log entries`);

    return NextResponse.json({
      message: `成功删除 ${deletedCount} 条日志记录`,
      deletedCount,
    });
  } catch (error) {
    console.error('Error deleting system logs:', error);
    return NextResponse.json(
      { error: 'Failed to delete system logs' },
      { status: 500 }
    );
  }
}
