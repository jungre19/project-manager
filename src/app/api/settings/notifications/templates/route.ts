import { NextRequest, NextResponse } from 'next/server';

// 模拟通知模板数据
const notificationTemplates = [
  {
    id: 'project_created',
    name: '项目创建通知',
    subject: '新项目创建：{{projectName}}',
    type: 'email',
    content: `尊敬的 {{userName}}，

新项目 "{{projectName}}" 已成功创建。

项目详情：
- 项目编号：{{projectCode}}
- 项目经理：{{projectManager}}
- 开始日期：{{startDate}}
- 预计结束日期：{{endDate}}

请点击以下链接查看项目详情：
{{projectUrl}}

祝好！
项目管理系统`,
    variables: [
      'projectName',
      'projectCode',
      'projectManager',
      'startDate',
      'endDate',
      'projectUrl',
      'userName',
    ],
    enabled: true,
  },
  {
    id: 'requirement_created',
    name: '需求创建通知',
    subject: '新需求提交：{{requirementTitle}}',
    type: 'email',
    content: `尊敬的 {{userName}}，

新的需求 "{{requirementTitle}}" 已提交到项目 "{{projectName}}" 中。

需求详情：
- 需求编号：{{requirementCode}}
- 优先级：{{priority}}
- 提交人：{{submitter}}
- 提交时间：{{submitTime}}

请点击以下链接查看需求详情：
{{requirementUrl}}

谢谢！
项目管理系统`,
    variables: [
      'requirementTitle',
      'projectName',
      'requirementCode',
      'priority',
      'submitter',
      'submitTime',
      'requirementUrl',
      'userName',
    ],
    enabled: true,
  },
  {
    id: 'deadline_reminder',
    name: '截止日期提醒',
    subject: '项目截止日期提醒：{{projectName}}',
    type: 'email',
    content: `尊敬的 {{userName}}，

温馨提醒：项目 "{{projectName}}" 将在 {{daysLeft}} 天后到期。

项目信息：
- 项目编号：{{projectCode}}
- 截止日期：{{deadline}}
- 当前进度：{{progress}}%
- 状态：{{status}}

请及时关注项目进展，确保按时完成。

项目链接：{{projectUrl}}

祝好！
项目管理系统`,
    variables: [
      'projectName',
      'projectCode',
      'deadline',
      'progress',
      'status',
      'daysLeft',
      'projectUrl',
      'userName',
    ],
    enabled: true,
  },
  {
    id: 'schedule_updated',
    name: '排期更新通知',
    subject: '项目排期更新：{{projectName}}',
    type: 'email',
    content: `尊敬的 {{userName}}，

项目 "{{projectName}}" 的排期已更新。

更新详情：
- 更新时间：{{updateTime}}
- 更新人：{{updater}}
- 原定完成日期：{{originalDate}}
- 新完成日期：{{newDate}}
- 更新原因：{{reason}}

请查看最新的项目排况：
{{projectUrl}}

谢谢！
项目管理系统`,
    variables: [
      'projectName',
      'updateTime',
      'updater',
      'originalDate',
      'newDate',
      'reason',
      'projectUrl',
      'userName',
    ],
    enabled: true,
  },
  {
    id: 'team_member_added',
    name: '团队成员加入通知',
    subject: '欢迎新成员加入：{{memberName}}',
    type: 'email',
    content: `尊敬的团队成员们，

我们很高兴地宣布，{{memberName}} 已加入项目团队！

成员信息：
- 姓名：{{memberName}}
- 职位：{{position}}
- 部门：{{department}}
- 加入项目：{{projectName}}
- 角色：{{role}}

让我们一起欢迎 {{memberName}} 的加入！

项目链接：{{projectUrl}}

祝好！
项目管理系统`,
    variables: [
      'memberName',
      'position',
      'department',
      'projectName',
      'role',
      'projectUrl',
    ],
    enabled: true,
  },
  {
    id: 'system_maintenance',
    name: '系统维护通知',
    subject: '系统维护通知：{{maintenanceType}}',
    type: 'email',
    content: `尊敬的用户，

系统将于 {{maintenanceTime}} 进行 {{maintenanceType}} 维护。

维护详情：
- 维护类型：{{maintenanceType}}
- 开始时间：{{startTime}}
- 预计结束时间：{{endTime}}
- 影响范围：{{affectedServices}}
- 维护原因：{{reason}}

维护期间，相关服务可能暂时无法使用。请提前做好准备，给您带来的不便敬请谅解。

如有紧急情况，请联系：{{contactInfo}}

谢谢您的理解与支持！
项目管理系统团队`,
    variables: [
      'maintenanceType',
      'maintenanceTime',
      'startTime',
      'endTime',
      'affectedServices',
      'reason',
      'contactInfo',
    ],
    enabled: true,
  },
];

export async function GET() {
  try {
    return NextResponse.json(notificationTemplates);
  } catch (error) {
    console.error('Error fetching notification templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notification templates' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { templateId, content, subject, enabled } = body;

    // 查找并更新模板
    const templateIndex = notificationTemplates.findIndex(
      t => t.id === templateId
    );
    if (templateIndex === -1) {
      return NextResponse.json({ error: '通知模板不存在' }, { status: 404 });
    }

    // 更新模板内容
    if (content !== undefined) {
      notificationTemplates[templateIndex].content = content;
    }
    if (subject !== undefined) {
      notificationTemplates[templateIndex].subject = subject;
    }
    if (enabled !== undefined) {
      notificationTemplates[templateIndex].enabled = enabled;
    }

    console.log(`Notification template ${templateId} updated`);

    return NextResponse.json({
      message: '通知模板已成功更新',
      template: notificationTemplates[templateIndex],
    });
  } catch (error) {
    console.error('Error updating notification template:', error);
    return NextResponse.json(
      { error: 'Failed to update notification template' },
      { status: 500 }
    );
  }
}
