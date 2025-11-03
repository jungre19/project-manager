import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Get recent projects
    const recentProjects = await prisma.project.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        status: true,
        createdAt: true,
      },
    });

    // Get recent requirements
    const recentRequirements = await prisma.requirement.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        project: {
          select: {
            name: true,
          },
        },
      },
    });

    // Get recent schedules
    const recentSchedules = await prisma.schedule.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        project: {
          select: {
            name: true,
          },
        },
      },
    });

    // Combine and format all activities
    const activities = [
      ...recentProjects.map(project => ({
        id: `project-${project.id}`,
        type: 'project' as const,
        title: project.name,
        status: project.status,
        createdAt: project.createdAt.toISOString(),
        project: project.name,
      })),
      ...recentRequirements.map(requirement => ({
        id: `requirement-${requirement.id}`,
        type: 'requirement' as const,
        title: requirement.title,
        status: requirement.status,
        createdAt: requirement.createdAt.toISOString(),
        project: requirement.project.name,
      })),
      ...recentSchedules.map(schedule => ({
        id: `schedule-${schedule.id}`,
        type: 'schedule' as const,
        title: schedule.title,
        status: schedule.status,
        createdAt: schedule.createdAt.toISOString(),
        project: schedule.project.name,
      })),
    ];

    // Sort by creation date (most recent first)
    activities.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json(activities);
  } catch (error) {
    console.error('Error fetching dashboard activities:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard activities' },
      { status: 500 }
    );
  }
}
