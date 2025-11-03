import { NextRequest, NextResponse } from 'next/server';

// 默认系统配置
const defaultConfig = {
  siteName: '企业项目管理系统',
  siteDescription: '专业的企业项目及需求管理平台',
  adminEmail: 'admin@example.com',
  maxFileSize: 10,
  allowedFileTypes: [
    '.pdf',
    '.doc',
    '.docx',
    '.xls',
    '.xlsx',
    '.png',
    '.jpg',
    '.jpeg',
  ],
  sessionTimeout: 24,
  maintenanceMode: false,
  registrationEnabled: false,
  emailNotificationsEnabled: true,
};

// 模拟系统配置存储（在实际应用中应该存储在数据库或配置文件中）
let systemConfig = { ...defaultConfig };

export async function GET() {
  try {
    return NextResponse.json(systemConfig);
  } catch (error) {
    console.error('Error fetching system config:', error);
    return NextResponse.json(
      { error: 'Failed to fetch system config' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入数据
    const {
      siteName,
      siteDescription,
      adminEmail,
      maxFileSize,
      allowedFileTypes,
      sessionTimeout,
      maintenanceMode,
      registrationEnabled,
      emailNotificationsEnabled,
    } = body;

    // 基本验证
    if (!siteName || !adminEmail) {
      return NextResponse.json(
        { error: '网站名称和管理员邮箱是必填项' },
        { status: 400 }
      );
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(adminEmail)) {
      return NextResponse.json(
        { error: '请输入有效的管理员邮箱地址' },
        { status: 400 }
      );
    }

    // 数值验证
    if (maxFileSize < 1 || maxFileSize > 100) {
      return NextResponse.json(
        { error: '文件大小限制必须在1-100MB之间' },
        { status: 400 }
      );
    }

    if (sessionTimeout < 1 || sessionTimeout > 168) {
      return NextResponse.json(
        { error: '会话超时时间必须在1-168小时之间' },
        { status: 400 }
      );
    }

    // 更新配置
    systemConfig = {
      siteName: siteName.trim(),
      siteDescription: siteDescription?.trim() || '',
      adminEmail: adminEmail.trim(),
      maxFileSize: Number(maxFileSize),
      allowedFileTypes: Array.isArray(allowedFileTypes)
        ? allowedFileTypes.filter(ext => ext.trim().startsWith('.'))
        : defaultConfig.allowedFileTypes,
      sessionTimeout: Number(sessionTimeout),
      maintenanceMode: Boolean(maintenanceMode),
      registrationEnabled: Boolean(registrationEnabled),
      emailNotificationsEnabled: Boolean(emailNotificationsEnabled),
    };

    // 在实际应用中，这里应该保存到数据库或配置文件
    console.log('System config updated:', systemConfig);

    return NextResponse.json({
      message: '系统配置已成功更新',
      config: systemConfig,
    });
  } catch (error) {
    console.error('Error updating system config:', error);
    return NextResponse.json(
      { error: 'Failed to update system config' },
      { status: 500 }
    );
  }
}
