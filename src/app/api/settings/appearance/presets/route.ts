import { NextResponse } from 'next/server';

// 预设主题配置
const appearancePresets = [
  {
    id: 'default',
    name: '默认主题',
    description: '系统默认的外观配置',
    settings: {
      theme: 'light',
      accentColor: '#3B82F6',
      borderRadius: 'medium',
      fontSize: 'medium',
      density: 'comfortable',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#3B82F6',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
    },
  },
  {
    id: 'dark',
    name: '深色主题',
    description: '适合夜间使用的深色主题',
    settings: {
      theme: 'dark',
      accentColor: '#60A5FA',
      borderRadius: 'medium',
      fontSize: 'medium',
      density: 'comfortable',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#60A5FA',
      background: '#111827',
      surface: '#1F2937',
      text: '#F9FAFB',
    },
  },
  {
    id: 'blue',
    name: '商务蓝',
    description: '专业的商务风格主题',
    settings: {
      theme: 'light',
      accentColor: '#1E40AF',
      borderRadius: 'small',
      fontSize: 'medium',
      density: 'compact',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#1E40AF',
      background: '#FFFFFF',
      surface: '#F0F9FF',
      text: '#1E293B',
    },
  },
  {
    id: 'green',
    name: '自然绿',
    description: '清新自然的绿色主题',
    settings: {
      theme: 'light',
      accentColor: '#059669',
      borderRadius: 'medium',
      fontSize: 'medium',
      density: 'comfortable',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#059669',
      background: '#FFFFFF',
      surface: '#F0FDF4',
      text: '#1F2937',
    },
  },
  {
    id: 'purple',
    name: '优雅紫',
    description: '现代优雅的紫色主题',
    settings: {
      theme: 'light',
      accentColor: '#7C3AED',
      borderRadius: 'large',
      fontSize: 'medium',
      density: 'spacious',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#7C3AED',
      background: '#FFFFFF',
      surface: '#FAFAFF',
      text: '#374151',
    },
  },
  {
    id: 'minimal',
    name: '极简风格',
    description: '简洁清爽的极简主题',
    settings: {
      theme: 'light',
      accentColor: '#6B7280',
      borderRadius: 'none',
      fontSize: 'small',
      density: 'compact',
      sidebarCollapsed: false,
      showPageHeaders: false,
      showBreadcrumb: false,
      animationsEnabled: false,
      reducedMotion: true,
      customCSS: '',
    },
    preview: {
      primary: '#6B7280',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#374151',
    },
  },
  {
    id: 'large',
    name: '大字体模式',
    description: '适合视力不佳的用户',
    settings: {
      theme: 'light',
      accentColor: '#3B82F6',
      borderRadius: 'medium',
      fontSize: 'extra-large',
      density: 'spacious',
      sidebarCollapsed: false,
      showPageHeaders: true,
      showBreadcrumb: true,
      animationsEnabled: true,
      reducedMotion: false,
      customCSS: '',
    },
    preview: {
      primary: '#3B82F6',
      background: '#FFFFFF',
      surface: '#F9FAFB',
      text: '#111827',
    },
  },
];

export async function GET() {
  try {
    return NextResponse.json(appearancePresets);
  } catch (error) {
    console.error('Error fetching appearance presets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appearance presets' },
      { status: 500 }
    );
  }
}
