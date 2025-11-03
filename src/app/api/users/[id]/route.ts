import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        projectMemberships: {
          include: {
            project: {
              select: {
                id: true,
                name: true,
                status: true,
                description: true,
              },
            },
          },
          orderBy: {
            joinedAt: 'desc',
          },
        },
        createdByRequirements: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            createdAt: true,
            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
        assignedToRequirements: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            createdAt: true,
            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
        assignedToSchedules: {
          select: {
            id: true,
            title: true,
            status: true,
            priority: true,
            startDate: true,
            endDate: true,
            progress: true,
            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          orderBy: {
            startDate: 'asc',
          },
          take: 10,
        },
        _count: {
          select: {
            projectMemberships: true,
            createdByRequirements: true,
            assignedToRequirements: true,
            createdBySchedules: true,
            assignedToSchedules: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      name,
      email,
      avatar,
      phone,
      department,
      position,
      bio,
      role,
      isActive,
    } = body;

    // 如果更新邮箱，检查是否已被其他用户使用
    if (email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id },
        },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: 'Email is already used by another user' },
          { status: 409 }
        );
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        avatar,
        phone,
        department,
        position,
        bio,
        role,
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        _count: {
          select: {
            projectMemberships: true,
          },
        },
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 检查用户是否有关联的项目、需求或排期
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            projectMemberships: true,
            createdByRequirements: true,
            assignedToRequirements: true,
            createdBySchedules: true,
            assignedToSchedules: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const totalCount =
      user._count.projectMemberships +
      user._count.createdByRequirements +
      user._count.assignedToRequirements +
      user._count.createdBySchedules +
      user._count.assignedToSchedules;

    if (totalCount > 0) {
      return NextResponse.json(
        {
          error:
            'Cannot delete user with associated projects, requirements, or schedules',
          details: {
            projectMemberships: user._count.projectMemberships,
            createdByRequirements: user._count.createdByRequirements,
            assignedToRequirements: user._count.assignedToRequirements,
            createdBySchedules: user._count.createdBySchedules,
            assignedToSchedules: user._count.assignedToSchedules,
          },
        },
        { status: 409 }
      );
    }

    await prisma.user.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}
