import { NextRequest, NextResponse } from 'next/server';

// 默认外观设置
const defaultAppearanceSettings = {
  theme: 'light', // light, dark, auto
  accentColor: '#3B82F6', // 主色调
  borderRadius: 'medium', // none, small, medium, large
  fontSize: 'medium', // small, medium, large, extra-large
  density: 'comfortable', // compact, comfortable, spacious
  sidebarCollapsed: false,
  showPageHeaders: true,
  showBreadcrumb: true,
  animationsEnabled: true,
  reducedMotion: false,
  customCSS: '',
};

// 模拟外观设置存储（在实际应用中应该存储在数据库中）
let appearanceSettings = { ...defaultAppearanceSettings };

export async function GET() {
  try {
    return NextResponse.json(appearanceSettings);
  } catch (error) {
    console.error('Error fetching appearance settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appearance settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入数据
    const {
      theme,
      accentColor,
      borderRadius,
      fontSize,
      density,
      sidebarCollapsed,
      showPageHeaders,
      showBreadcrumb,
      animationsEnabled,
      reducedMotion,
      customCSS,
    } = body;

    // 验证主题
    const validThemes = ['light', 'dark', 'auto'];
    if (!validThemes.includes(theme)) {
      return NextResponse.json({ error: '无效的主题设置' }, { status: 400 });
    }

    // 验证圆角大小
    const validBorderRadiuses = ['none', 'small', 'medium', 'large'];
    if (!validBorderRadiuses.includes(borderRadius)) {
      return NextResponse.json({ error: '无效的圆角设置' }, { status: 400 });
    }

    // 验证字体大小
    const validFontSizes = ['small', 'medium', 'large', 'extra-large'];
    if (!validFontSizes.includes(fontSize)) {
      return NextResponse.json(
        { error: '无效的字体大小设置' },
        { status: 400 }
      );
    }

    // 验证密度
    const validDensities = ['compact', 'comfortable', 'spacious'];
    if (!validDensities.includes(density)) {
      return NextResponse.json({ error: '无效的密度设置' }, { status: 400 });
    }

    // 验证颜色格式
    const colorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (accentColor && !colorRegex.test(accentColor)) {
      return NextResponse.json(
        { error: '无效的颜色格式，请使用十六进制颜色代码' },
        { status: 400 }
      );
    }

    // 更新外观设置
    appearanceSettings = {
      theme: String(theme),
      accentColor: String(accentColor),
      borderRadius: String(borderRadius),
      fontSize: String(fontSize),
      density: String(density),
      sidebarCollapsed: Boolean(sidebarCollapsed),
      showPageHeaders: Boolean(showPageHeaders),
      showBreadcrumb: Boolean(showBreadcrumb),
      animationsEnabled: Boolean(animationsEnabled),
      reducedMotion: Boolean(reducedMotion),
      customCSS: String(customCSS || ''),
    };

    // 在实际应用中，这里应该保存到数据库
    console.log('Appearance settings updated:', appearanceSettings);

    return NextResponse.json({
      message: '外观设置已成功更新',
      settings: appearanceSettings,
    });
  } catch (error) {
    console.error('Error updating appearance settings:', error);
    return NextResponse.json(
      { error: 'Failed to update appearance settings' },
      { status: 500 }
    );
  }
}
