import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // 获取数据库统计信息
    const [userCount, projectCount, requirementCount, scheduleCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.project.count(),
        prisma.requirement.count(),
        prisma.schedule.count(),
      ]);

    // 模拟系统信息（在实际应用中可以从环境变量或配置文件中获取）
    const systemInfo = {
      version: '1.0.0',
      nodeVersion: process.version,
      database: 'SQLite (开发) / PostgreSQL (生产)',
      environment: process.env.NODE_ENV || 'development',
      lastBackup: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 模拟昨天备份
      statistics: {
        users: userCount,
        projects: projectCount,
        requirements: requirementCount,
        schedules: scheduleCount,
      },
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      platform: process.platform,
      arch: process.arch,
    };

    return NextResponse.json(systemInfo);
  } catch (error) {
    console.error('Error fetching system info:', error);
    return NextResponse.json(
      { error: 'Failed to fetch system info' },
      { status: 500 }
    );
  }
}
