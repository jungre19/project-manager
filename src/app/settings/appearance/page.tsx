'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Layout } from '@/components/layout/layout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTheme } from '@/contexts/ThemeContext';
import {
  ArrowLeft,
  Palette,
  Settings,
  Save,
  Eye,
  Brush,
  Monitor,
  Moon,
  Sun,
  Type,
  Layout as LayoutIcon,
  Zap,
  Code,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

interface AppearanceSettings {
  theme: 'light' | 'dark' | 'auto';
  accentColor: string;
  borderRadius: 'none' | 'small' | 'medium' | 'large';
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  density: 'compact' | 'comfortable' | 'spacious';
  sidebarCollapsed: boolean;
  showPageHeaders: boolean;
  showBreadcrumb: boolean;
  animationsEnabled: boolean;
  reducedMotion: boolean;
  customCSS: string;
}

interface AppearancePreset {
  id: string;
  name: string;
  description: string;
  settings: AppearanceSettings;
  preview: {
    primary: string;
    background: string;
    surface: string;
    text: string;
  };
}

export default function AppearanceSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const themeContext = useTheme();

  const [loading, setLoading] = useState(false);
  const [presetsLoading, setPresetsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [presets, setPresets] = useState<AppearancePreset[]>([]);

  // 使用主题上下文的设置
  const settings = {
    theme: themeContext.theme,
    accentColor: themeContext.accentColor,
    borderRadius: themeContext.borderRadius,
    fontSize: themeContext.fontSize,
    density: themeContext.density,
    sidebarCollapsed: false, // 这些可以从context中添加
    showPageHeaders: true,
    showBreadcrumb: true,
    animationsEnabled: themeContext.animationsEnabled,
    reducedMotion: themeContext.reducedMotion,
    customCSS: '',
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchAppearancePresets();
  }, [session, status, router]);

  const fetchAppearancePresets = async () => {
    try {
      const response = await fetch('/api/settings/appearance/presets');
      if (response.ok) {
        const data = await response.json();
        setPresets(data);
      }
    } catch (error) {
      console.error('Error fetching appearance presets:', error);
    } finally {
      setPresetsLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      // 使用ThemeContext的saveSettings方法
      await themeContext.saveSettings();
      setMessage({ type: 'success', text: '外观设置已成功保存' });
    } catch (error) {
      console.error('Error saving appearance settings:', error);
      setMessage({ type: 'error', text: '保存设置失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    const target = e.target as HTMLInputElement;

    // 使用ThemeContext的方法来更新设置
    switch (name) {
      case 'theme':
        themeContext.setTheme(value as 'light' | 'dark' | 'auto');
        break;
      case 'accentColor':
        themeContext.setAccentColor(value);
        break;
      case 'borderRadius':
        themeContext.setBorderRadius(value);
        break;
      case 'fontSize':
        themeContext.setFontSize(value);
        break;
      case 'density':
        themeContext.setDensity(value);
        break;
      case 'animationsEnabled':
        themeContext.setAnimationsEnabled(target.checked);
        break;
      case 'reducedMotion':
        themeContext.setReducedMotion(target.checked);
        break;
    }
  };

  const applyPreset = (preset: AppearancePreset) => {
    // 使用ThemeContext应用预设主题
    themeContext.setTheme(preset.settings.theme);
    themeContext.setAccentColor(preset.settings.accentColor);
    themeContext.setBorderRadius(preset.settings.borderRadius);
    themeContext.setFontSize(preset.settings.fontSize);
    themeContext.setDensity(preset.settings.density);
    themeContext.setAnimationsEnabled(preset.settings.animationsEnabled);
    themeContext.setReducedMotion(preset.settings.reducedMotion);

    setMessage({ type: 'success', text: `已应用"${preset.name}"预设主题` });
  };

  if (status === 'loading' || presetsLoading || themeContext.isLoading) {
    return (
      <Layout>
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-64 bg-gray-200 rounded animate-pulse"
              ></div>
            ))}
          </div>
        </div>
      </Layout>
    );
  }

  if (!session || session.user.role !== 'admin') {
    return (
      <Layout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">访问受限</h1>
          <p className="text-gray-600 mb-6">只有管理员可以访问外观设置</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

  const themeIcons = {
    light: <Sun className="h-4 w-4" />,
    dark: <Moon className="h-4 w-4" />,
    auto: <Monitor className="h-4 w-4" />,
  };

  const themeLabels = {
    light: '浅色主题',
    dark: '深色主题',
    auto: '跟随系统',
  };

  const borderRadiusLabels = {
    none: '无圆角',
    small: '小圆角',
    medium: '中等圆角',
    large: '大圆角',
  };

  const fontSizeLabels = {
    small: '小字体',
    medium: '中等字体',
    large: '大字体',
    'extra-large': '特大字体',
  };

  const densityLabels = {
    compact: '紧凑',
    comfortable: '舒适',
    spacious: '宽松',
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/settings">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">外观设置</h1>
              <p className="text-gray-600 mt-1">
                自定义系统的界面外观和交互体验
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge
              variant="outline"
              className="text-green-600 border-green-600"
            >
              管理员权限
            </Badge>
          </div>
        </div>

        {message && (
          <Card
            className={`border-l-4 ${message.type === 'success' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}
          >
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3">
                {message.type === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`font-medium ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}
                >
                  {message.text}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger
              value="general"
              className="flex items-center space-x-2"
            >
              <Settings className="h-4 w-4" />
              <span>常规设置</span>
            </TabsTrigger>
            <TabsTrigger
              value="presets"
              className="flex items-center space-x-2"
            >
              <Palette className="h-4 w-4" />
              <span>主题预设</span>
            </TabsTrigger>
            <TabsTrigger value="layout" className="flex items-center space-x-2">
              <LayoutIcon className="h-4 w-4" />
              <span>布局选项</span>
            </TabsTrigger>
            <TabsTrigger
              value="advanced"
              className="flex items-center space-x-2"
            >
              <Code className="h-4 w-4" />
              <span>高级设置</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* 主题设置 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="h-5 w-5" />
                  <span>主题设置</span>
                </CardTitle>
                <CardDescription>选择系统的颜色主题和主色调</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>主题模式</Label>
                  <div className="grid grid-cols-3 gap-4">
                    {(['light', 'dark', 'auto'] as const).map(theme => (
                      <div key={theme} className="relative">
                        <input
                          type="radio"
                          id={`theme-${theme}`}
                          name="theme"
                          value={theme}
                          checked={settings.theme === theme}
                          onChange={handleInputChange}
                          className="sr-only peer"
                        />
                        <label
                          htmlFor={`theme-${theme}`}
                          className="flex items-center justify-center space-x-2 p-4 border rounded-lg cursor-pointer transition-colors peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:bg-gray-50"
                        >
                          {themeIcons[theme]}
                          <span className="text-sm font-medium">
                            {themeLabels[theme]}
                          </span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accentColor">主色调</Label>
                  <div className="flex items-center space-x-4">
                    <Input
                      id="accentColor"
                      name="accentColor"
                      type="color"
                      value={settings.accentColor}
                      onChange={handleInputChange}
                      className="h-10 w-20"
                    />
                    <Input
                      value={settings.accentColor}
                      onChange={handleInputChange}
                      name="accentColor"
                      placeholder="#3B82F6"
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    选择系统的主要颜色，将应用于按钮、链接等交互元素
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 字体和大小 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Type className="h-5 w-5" />
                  <span>字体和大小</span>
                </CardTitle>
                <CardDescription>调整字体大小和界面元素密度</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fontSize">字体大小</Label>
                  <select
                    id="fontSize"
                    name="fontSize"
                    value={settings.fontSize}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Object.entries(fontSizeLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="density">界面密度</Label>
                  <select
                    id="density"
                    name="density"
                    value={settings.density}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Object.entries(densityLabels).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="borderRadius">圆角大小</Label>
                  <select
                    id="borderRadius"
                    name="borderRadius"
                    value={settings.borderRadius}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {Object.entries(borderRadiusLabels).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="presets" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {presets.map(preset => (
                <Card
                  key={preset.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{preset.name}</CardTitle>
                      <div className="flex space-x-1">
                        <div
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: preset.preview.primary }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: preset.preview.background }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: preset.preview.surface }}
                        />
                      </div>
                    </div>
                    <CardDescription>{preset.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      className="w-full h-20 rounded-md border-2 mb-4"
                      style={{
                        backgroundColor: preset.preview.background,
                        borderColor: preset.preview.primary,
                      }}
                    >
                      <div className="p-2">
                        <div
                          className="w-16 h-2 rounded mb-2"
                          style={{ backgroundColor: preset.preview.primary }}
                        />
                        <div
                          className="w-24 h-1 rounded"
                          style={{
                            backgroundColor: preset.preview.text,
                            opacity: 0.6,
                          }}
                        />
                      </div>
                    </div>
                    <Button
                      onClick={() => applyPreset(preset)}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      <Brush className="h-4 w-4 mr-2" />
                      应用主题
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="layout" className="space-y-6">
            {/* 布局选项 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <LayoutIcon className="h-5 w-5" />
                  <span>布局选项</span>
                </CardTitle>
                <CardDescription>自定义界面布局和显示选项</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">折叠侧边栏</Label>
                      <p className="text-sm text-gray-500">
                        默认情况下折叠侧边栏以节省空间
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="sidebarCollapsed"
                      checked={settings.sidebarCollapsed}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">显示页面标题</Label>
                      <p className="text-sm text-gray-500">
                        在页面顶部显示标题和描述
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="showPageHeaders"
                      checked={settings.showPageHeaders}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">显示面包屑导航</Label>
                      <p className="text-sm text-gray-500">
                        显示当前页面的导航路径
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="showBreadcrumb"
                      checked={settings.showBreadcrumb}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 动画效果 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5" />
                  <span>动画效果</span>
                </CardTitle>
                <CardDescription>配置界面动画和过渡效果</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">启用动画</Label>
                      <p className="text-sm text-gray-500">
                        启用界面过渡动画和微交互
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="animationsEnabled"
                      checked={settings.animationsEnabled}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">减少动画</Label>
                      <p className="text-sm text-gray-500">
                        减少动画效果以提高性能和可访问性
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="reducedMotion"
                      checked={settings.reducedMotion}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-6">
            {/* 自定义CSS */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Code className="h-5 w-5" />
                  <span>自定义CSS</span>
                </CardTitle>
                <CardDescription>
                  添加自定义CSS代码来进一步定制界面外观
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="customCSS">自定义CSS代码</Label>
                  <textarea
                    id="customCSS"
                    name="customCSS"
                    value={settings.customCSS}
                    onChange={handleInputChange}
                    rows={10}
                    placeholder="/* 在此输入自定义CSS代码 */&#10;.custom-class {&#10;  color: #3B82F6;&#10;}"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500">
                    注意：自定义CSS可能会影响系统功能，请谨慎使用
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-600">
                    自定义CSS将应用于整个系统界面
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 操作按钮 */}
        <div className="flex justify-end pt-6 border-t">
          <Button
            onClick={handleSave}
            disabled={loading}
            className="flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>{loading ? '保存中...' : '保存设置'}</span>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
