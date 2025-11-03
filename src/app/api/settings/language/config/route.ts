import { NextRequest, NextResponse } from 'next/server';

// 默认语言设置
const defaultLanguageSettings = {
  defaultLanguage: 'zh-CN',
  fallbackLanguage: 'en-US',
  enableAutoDetection: true,
  showLanguageSelector: true,
  dateFormat: 'YYYY-MM-DD',
  timeFormat: '24h', // 12h, 24h
  timezone: 'Asia/Shanghai',
  numberFormat: 'zh-CN', // 数字格式化区域设置
  currency: 'CNY',
  currencySymbol: '¥',
};

// 模拟语言设置存储（在实际应用中应该存储在数据库中）
let languageSettings = { ...defaultLanguageSettings };

// 支持的语言列表
const supportedLanguages = [
  {
    code: 'zh-CN',
    name: '简体中文',
    nativeName: '简体中文',
    flag: '🇨🇳',
    rtl: false,
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
  },
  {
    code: 'zh-TW',
    name: '繁体中文',
    nativeName: '繁體中文',
    flag: '🇹🇼',
    rtl: false,
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
  },
  {
    code: 'en-US',
    name: 'English (US)',
    nativeName: 'English',
    flag: '🇺🇸',
    rtl: false,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
  },
  {
    code: 'en-GB',
    name: 'English (UK)',
    nativeName: 'English',
    flag: '🇬🇧',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
  {
    code: 'ja-JP',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    rtl: false,
    dateFormat: 'YYYY/MM/DD',
    timeFormat: '24h',
  },
  {
    code: 'ko-KR',
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    rtl: false,
    dateFormat: 'YYYY. MM. DD.',
    timeFormat: '24h',
  },
  {
    code: 'fr-FR',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
  {
    code: 'de-DE',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
    rtl: false,
    dateFormat: 'DD.MM.YYYY',
    timeFormat: '24h',
  },
  {
    code: 'es-ES',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    rtl: false,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '24h',
  },
  {
    code: 'ru-RU',
    name: 'Russian',
    nativeName: 'Русский',
    flag: '🇷🇺',
    rtl: false,
    dateFormat: 'DD.MM.YYYY',
    timeFormat: '24h',
  },
  {
    code: 'ar-SA',
    name: 'Arabic',
    nativeName: 'العربية',
    flag: '🇸🇦',
    rtl: true,
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
  },
];

export async function GET() {
  try {
    return NextResponse.json({
      settings: languageSettings,
      supportedLanguages,
    });
  } catch (error) {
    console.error('Error fetching language settings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch language settings' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    // 验证输入数据
    const {
      defaultLanguage,
      fallbackLanguage,
      enableAutoDetection,
      showLanguageSelector,
      dateFormat,
      timeFormat,
      timezone,
      numberFormat,
      currency,
      currencySymbol,
    } = body;

    // 验证语言代码
    const validLanguageCodes = supportedLanguages.map(lang => lang.code);
    if (!validLanguageCodes.includes(defaultLanguage)) {
      return NextResponse.json(
        { error: '无效的默认语言设置' },
        { status: 400 }
      );
    }

    if (!validLanguageCodes.includes(fallbackLanguage)) {
      return NextResponse.json(
        { error: '无效的回退语言设置' },
        { status: 400 }
      );
    }

    // 验证时间格式
    const validTimeFormats = ['12h', '24h'];
    if (!validTimeFormats.includes(timeFormat)) {
      return NextResponse.json(
        { error: '无效的时间格式设置' },
        { status: 400 }
      );
    }

    // 验证时区（简单验证）
    const timezoneRegex = /^[A-Za-z_]+\/[A-Za-z_]+$/;
    if (timezone && !timezoneRegex.test(timezone)) {
      return NextResponse.json({ error: '无效的时区格式' }, { status: 400 });
    }

    // 验证货币代码（简单验证）
    const currencyRegex = /^[A-Z]{3}$/;
    if (currency && !currencyRegex.test(currency)) {
      return NextResponse.json(
        { error: '无效的货币代码格式' },
        { status: 400 }
      );
    }

    // 更新语言设置
    languageSettings = {
      defaultLanguage: String(defaultLanguage),
      fallbackLanguage: String(fallbackLanguage),
      enableAutoDetection: Boolean(enableAutoDetection),
      showLanguageSelector: Boolean(showLanguageSelector),
      dateFormat: String(dateFormat),
      timeFormat: String(timeFormat),
      timezone: String(timezone),
      numberFormat: String(numberFormat),
      currency: String(currency),
      currencySymbol: String(currencySymbol),
    };

    // 在实际应用中，这里应该保存到数据库
    console.log('Language settings updated:', languageSettings);

    return NextResponse.json({
      message: '语言设置已成功更新',
      settings: languageSettings,
    });
  } catch (error) {
    console.error('Error updating language settings:', error);
    return NextResponse.json(
      { error: 'Failed to update language settings' },
      { status: 500 }
    );
  }
}
