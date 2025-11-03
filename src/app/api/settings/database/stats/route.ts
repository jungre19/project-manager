import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { promises as fs } from 'fs';
import path from 'path';

export async function GET() {
  try {
    // 获取数据库记录统计
    const [userCount, projectCount, requirementCount, scheduleCount] =
      await Promise.all([
        prisma.user.count(),
        prisma.project.count(),
        prisma.requirement.count(),
        prisma.schedule.count(),
      ]);

    // 获取数据库文件大小（SQLite）
    let totalSize = '未知';
    let lastBackup: string | undefined;
    let lastOptimization: string | undefined;

    try {
      const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
      if (require('fs').existsSync(dbPath)) {
        const stats = await fs.stat(dbPath);
        totalSize = formatFileSize(stats.size);
      }
    } catch (error) {
      console.error('Error getting database size:', error);
    }

    // 模拟备份和优化时间
    lastBackup = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(); // 2天前
    lastOptimization = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    ).toISOString(); // 7天前

    // 判断数据库健康状态
    let status: 'healthy' | 'warning' | 'error' = 'healthy';

    // 如果没有用户或者数据量很少，可能是新系统
    if (userCount === 0) {
      status = 'warning';
    }

    // 如果最后备份时间超过7天，设为警告
    if (lastBackup) {
      const daysSinceLastBackup =
        (Date.now() - new Date(lastBackup).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceLastBackup > 7) {
        status = 'warning';
      }
    }

    const databaseStats = {
      totalSize,
      recordCounts: {
        users: userCount,
        projects: projectCount,
        requirements: requirementCount,
        schedules: scheduleCount,
      },
      lastBackup,
      lastOptimization,
      status,
      // 额外的统计信息
      totalRecords: userCount + projectCount + requirementCount + scheduleCount,
      connections: 1, // SQLite 通常只有一个连接
      uptime: process.uptime(),
    };

    return NextResponse.json(databaseStats);
  } catch (error) {
    console.error('Error fetching database stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch database stats' },
      { status: 500 }
    );
  }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
