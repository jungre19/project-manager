import { NextResponse } from 'next/server';

// 模拟备份历史数据存储
const mockBackupHistory = [
  {
    id: '1',
    filename: 'backup-2024-01-15.db',
    size: '2.4 MB',
    createdAt: new Date('2024-01-15T10:30:00Z').toISOString(),
    status: 'completed' as const,
  },
  {
    id: '2',
    filename: 'backup-2024-01-14.db',
    size: '2.3 MB',
    createdAt: new Date('2024-01-14T10:30:00Z').toISOString(),
    status: 'completed' as const,
  },
  {
    id: '3',
    filename: 'backup-2024-01-13.db',
    size: '2.2 MB',
    createdAt: new Date('2024-01-13T10:30:00Z').toISOString(),
    status: 'completed' as const,
  },
];

export async function GET() {
  try {
    // 在实际应用中，这里应该从数据库或文件系统中读取备份历史
    return NextResponse.json(mockBackupHistory);
  } catch (error) {
    console.error('Error fetching backup history:', error);
    return NextResponse.json(
      { error: 'Failed to fetch backup history' },
      { status: 500 }
    );
  }
}
