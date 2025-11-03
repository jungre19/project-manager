import { NextRequest, NextResponse } from 'next/server';

// 默认通知设置
const defaultNotificationSettings = {
  emailNotifications: {
    projectCreated: true,
    projectUpdated: true,
    requirementCreated: true,
    requirementUpdated: true,
    scheduleUpdated: true,
    deadlineReminder: true,
    teamMemberAdded: true,
    systemMaintenance: true,
  },
  inAppNotifications: {
    projectCreated: true,
    projectUpdated: true,
    requirementCreated: true,
    requirementUpdated: true,
    scheduleUpdated: true,
    deadlineReminder: true,
    teamMemberAdded: true,
    systemMaintenance: true,
  },
  notificationFrequency: 'immediate', // immediate, hourly, daily, weekly
  quietHoursEnabled: false,
  quietHoursStart: '22:00',
  quietHoursEnd: '08:00',
  emailSettings: {
    fromName: '项目管理系统',
    fromEmail: 'noreply@projectmanager.com',
    replyTo: 'support@projectmanager.com',
  },
};

// 模拟通知设置存储（在实际应用中应该存储在数据库中）
let notificationSettings = { ...defaultNotificationSettings };

export async function GET() {
  try {
    return NextResponse.json(notificationSettings);
  } catch (error) {
    console.error('Error fetching notification settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notification settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入数据
    const {
      emailNotifications,
      inAppNotifications,
      notificationFrequency,
      quietHoursEnabled,
      quietHoursStart,
      quietHoursEnd,
      emailSettings,
    } = body;

    // 验证通知频率
    const validFrequencies = ['immediate', 'hourly', 'daily', 'weekly'];
    if (!validFrequencies.includes(notificationFrequency)) {
      return NextResponse.json({ error: '无效的通知频率' }, { status: 400 });
    }

    // 验证时间格式
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (quietHoursStart && !timeRegex.test(quietHoursStart)) {
      return NextResponse.json(
        { error: '无效的开始时间格式，请使用 HH:MM 格式' },
        { status: 400 }
      );
    }

    if (quietHoursEnd && !timeRegex.test(quietHoursEnd)) {
      return NextResponse.json(
        { error: '无效的结束时间格式，请使用 HH:MM 格式' },
        { status: 400 }
      );
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (emailSettings?.fromEmail && !emailRegex.test(emailSettings.fromEmail)) {
      return NextResponse.json(
        { error: '无效的发件人邮箱地址' },
        { status: 400 }
      );
    }

    if (emailSettings?.replyTo && !emailRegex.test(emailSettings.replyTo)) {
      return NextResponse.json(
        { error: '无效的回复邮箱地址' },
        { status: 400 }
      );
    }

    // 更新通知设置
    notificationSettings = {
      emailNotifications: {
        projectCreated: Boolean(emailNotifications?.projectCreated),
        projectUpdated: Boolean(emailNotifications?.projectUpdated),
        requirementCreated: Boolean(emailNotifications?.requirementCreated),
        requirementUpdated: Boolean(emailNotifications?.requirementUpdated),
        scheduleUpdated: Boolean(emailNotifications?.scheduleUpdated),
        deadlineReminder: Boolean(emailNotifications?.deadlineReminder),
        teamMemberAdded: Boolean(emailNotifications?.teamMemberAdded),
        systemMaintenance: Boolean(emailNotifications?.systemMaintenance),
      },
      inAppNotifications: {
        projectCreated: Boolean(inAppNotifications?.projectCreated),
        projectUpdated: Boolean(inAppNotifications?.projectUpdated),
        requirementCreated: Boolean(inAppNotifications?.requirementCreated),
        requirementUpdated: Boolean(inAppNotifications?.requirementUpdated),
        scheduleUpdated: Boolean(inAppNotifications?.scheduleUpdated),
        deadlineReminder: Boolean(inAppNotifications?.deadlineReminder),
        teamMemberAdded: Boolean(inAppNotifications?.teamMemberAdded),
        systemMaintenance: Boolean(inAppNotifications?.systemMaintenance),
      },
      notificationFrequency: String(notificationFrequency),
      quietHoursEnabled: Boolean(quietHoursEnabled),
      quietHoursStart: String(quietHoursStart),
      quietHoursEnd: String(quietHoursEnd),
      emailSettings: {
        fromName: String(emailSettings?.fromName || '项目管理系统'),
        fromEmail: String(
          emailSettings?.fromEmail || 'noreply@projectmanager.com'
        ),
        replyTo: String(emailSettings?.replyTo || 'support@projectmanager.com'),
      },
    };

    // 在实际应用中，这里应该保存到数据库
    console.log('Notification settings updated:', notificationSettings);

    return NextResponse.json({
      message: '通知设置已成功更新',
      settings: notificationSettings,
    });
  } catch (error) {
    console.error('Error updating notification settings:', error);
    return NextResponse.json(
      { error: 'Failed to update notification settings' },
      { status: 500 }
    );
  }
}
