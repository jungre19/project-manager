import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalProjects,
      activeProjects,
      totalRequirements,
      completedRequirements,
      totalSchedules,
      upcomingDeadlines,
      totalUsers,
    ] = await Promise.all([
      // Total projects
      prisma.project.count(),

      // Active projects
      prisma.project.count({
        where: { status: 'active' },
      }),

      // Total requirements
      prisma.requirement.count(),

      // Completed requirements
      prisma.requirement.count({
        where: { status: 'completed' },
      }),

      // Total schedules
      prisma.schedule.count(),

      // Upcoming deadlines (next 7 days)
      prisma.schedule.count({
        where: {
          endDate: {
            gte: new Date(),
            lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
          status: {
            not: 'completed',
          },
        },
      }),

      // Total active users
      prisma.user.count({
        where: { isActive: true },
      }),
    ]);

    const stats = {
      totalProjects,
      activeProjects,
      totalRequirements,
      completedRequirements,
      totalSchedules,
      upcomingDeadlines,
      totalUsers,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    );
  }
}
