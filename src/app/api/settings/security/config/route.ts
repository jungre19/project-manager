import { NextRequest, NextResponse } from 'next/server';

// 默认安全设置
const defaultSecuritySettings = {
  passwordMinLength: 8,
  passwordRequireUppercase: true,
  passwordRequireLowercase: true,
  passwordRequireNumbers: true,
  passwordRequireSpecialChars: false,
  sessionTimeoutMinutes: 30,
  maxLoginAttempts: 5,
  lockoutDurationMinutes: 15,
  twoFactorEnabled: false,
  ipWhitelistEnabled: false,
  allowedIPs: [],
  auditLogEnabled: true,
};

// 模拟安全设置存储（在实际应用中应该存储在数据库或配置文件中）
let securitySettings = { ...defaultSecuritySettings };

export async function GET() {
  try {
    return NextResponse.json(securitySettings);
  } catch (error) {
    console.error('Error fetching security settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch security settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入数据
    const {
      passwordMinLength,
      passwordRequireUppercase,
      passwordRequireLowercase,
      passwordRequireNumbers,
      passwordRequireSpecialChars,
      sessionTimeoutMinutes,
      maxLoginAttempts,
      lockoutDurationMinutes,
      twoFactorEnabled,
      ipWhitelistEnabled,
      allowedIPs,
      auditLogEnabled,
    } = body;

    // 基本验证
    if (passwordMinLength < 6 || passwordMinLength > 32) {
      return NextResponse.json(
        { error: '密码长度必须在6-32位之间' },
        { status: 400 }
      );
    }

    if (sessionTimeoutMinutes < 5 || sessionTimeoutMinutes > 1440) {
      return NextResponse.json(
        { error: '会话超时时间必须在5-1440分钟之间' },
        { status: 400 }
      );
    }

    if (maxLoginAttempts < 3 || maxLoginAttempts > 10) {
      return NextResponse.json(
        { error: '最大登录尝试次数必须在3-10次之间' },
        { status: 400 }
      );
    }

    if (lockoutDurationMinutes < 5 || lockoutDurationMinutes > 1440) {
      return NextResponse.json(
        { error: '锁定持续时间必须在5-1440分钟之间' },
        { status: 400 }
      );
    }

    // 如果启用了IP白名单，验证IP地址格式
    if (ipWhitelistEnabled && allowedIPs && allowedIPs.length > 0) {
      const ipRegex =
        /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)(?:\/(?:[0-9]|[1-2][0-9]|3[0-2]))?$/;
      for (const ip of allowedIPs) {
        if (!ipRegex.test(ip.trim())) {
          return NextResponse.json(
            { error: `无效的IP地址格式: ${ip}` },
            { status: 400 }
          );
        }
      }
    }

    // 更新安全设置
    securitySettings = {
      passwordMinLength: Number(passwordMinLength),
      passwordRequireUppercase: Boolean(passwordRequireUppercase),
      passwordRequireLowercase: Boolean(passwordRequireLowercase),
      passwordRequireNumbers: Boolean(passwordRequireNumbers),
      passwordRequireSpecialChars: Boolean(passwordRequireSpecialChars),
      sessionTimeoutMinutes: Number(sessionTimeoutMinutes),
      maxLoginAttempts: Number(maxLoginAttempts),
      lockoutDurationMinutes: Number(lockoutDurationMinutes),
      twoFactorEnabled: Boolean(twoFactorEnabled),
      ipWhitelistEnabled: Boolean(ipWhitelistEnabled),
      allowedIPs: Array.isArray(allowedIPs) ? allowedIPs : [],
      auditLogEnabled: Boolean(auditLogEnabled),
    };

    // 在实际应用中，这里应该保存到数据库或配置文件
    console.log('Security settings updated:', securitySettings);

    // 记录审计日志（如果启用）
    if (securitySettings.auditLogEnabled) {
      console.log(
        `[AUDIT] Security settings updated by admin at ${new Date().toISOString()}`
      );
    }

    return NextResponse.json({
      message: '安全设置已成功更新',
      settings: securitySettings,
    });
  } catch (error) {
    console.error('Error updating security settings:', error);
    return NextResponse.json(
      { error: 'Failed to update security settings' },
      { status: 500 }
    );
  }
}
