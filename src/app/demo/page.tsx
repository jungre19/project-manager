'use client';

import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sun,
  Moon,
  Monitor,
  Palette,
  Globe,
  Languages,
  Settings,
  CheckCircle,
} from 'lucide-react';

export default function DemoPage() {
  const themeContext = useTheme();
  const languageContext = useLanguage();
  const [activeTab, setActiveTab] = useState('theme');

  const { t } = languageContext;

  const themePresets = [
    { name: '浅色主题', theme: 'light' as const, icon: Sun },
    { name: '深色主题', theme: 'dark' as const, icon: Moon },
    { name: '跟随系统', theme: 'auto' as const, icon: Monitor },
  ];

  const languagePresets = [
    { code: 'zh-CN', name: '简体中文', flag: '🇨🇳' },
    { code: 'en-US', name: 'English', flag: '🇺🇸' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold">{t('app.title')}</h1>
          <p className="text-muted-foreground">主题和语言切换演示页面</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="theme" className="flex items-center space-x-2">
              <Palette className="h-4 w-4" />
              <span>主题设置</span>
            </TabsTrigger>
            <TabsTrigger
              value="language"
              className="flex items-center space-x-2"
            >
              <Languages className="h-4 w-4" />
              <span>语言设置</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="theme" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>主题模式</span>
                </CardTitle>
                <CardDescription>
                  当前主题:{' '}
                  {themeContext.theme === 'light'
                    ? '浅色'
                    : themeContext.theme === 'dark'
                      ? '深色'
                      : '跟随系统'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {themePresets.map(preset => {
                    const Icon = preset.icon;
                    return (
                      <Button
                        key={preset.theme}
                        variant={
                          themeContext.theme === preset.theme
                            ? 'default'
                            : 'outline'
                        }
                        onClick={() => themeContext.setTheme(preset.theme)}
                        className="flex items-center space-x-2 h-auto p-4"
                      >
                        <Icon className="h-6 w-6" />
                        <div className="text-left">
                          <div className="font-medium">{preset.name}</div>
                          <div className="text-sm opacity-70">
                            {preset.theme === 'light' && '明亮清爽的界面'}
                            {preset.theme === 'dark' && '深色护眼界面'}
                            {preset.theme === 'auto' && '跟随系统设置'}
                          </div>
                        </div>
                        {themeContext.theme === preset.theme && (
                          <CheckCircle className="h-4 w-4 ml-auto" />
                        )}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>主题色彩</CardTitle>
                <CardDescription>自定义主色调</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <input
                      type="color"
                      value={themeContext.accentColor}
                      onChange={e =>
                        themeContext.setAccentColor(e.target.value)
                      }
                      className="h-10 w-20 rounded border border"
                    />
                    <input
                      type="text"
                      value={themeContext.accentColor}
                      onChange={e =>
                        themeContext.setAccentColor(e.target.value)
                      }
                      className="flex-1 px-3 py-2 border border rounded-md bg-background"
                      placeholder="#3B82F6"
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {[
                      '#3B82F6',
                      '#EF4444',
                      '#10B981',
                      '#F59E0B',
                      '#8B5CF6',
                    ].map(color => (
                      <button
                        key={color}
                        onClick={() => themeContext.setAccentColor(color)}
                        className="h-12 rounded border-2 transition-all hover:scale-105"
                        style={{
                          backgroundColor: color,
                          borderColor:
                            themeContext.accentColor === color
                              ? color
                              : 'transparent',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>界面设置</CardTitle>
                <CardDescription>字体、密度和动画设置</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">字体大小</label>
                    <select
                      value={themeContext.fontSize}
                      onChange={e => themeContext.setFontSize(e.target.value)}
                      className="w-full px-3 py-2 border border rounded-md bg-background"
                    >
                      <option value="small">小</option>
                      <option value="medium">中</option>
                      <option value="large">大</option>
                      <option value="extra-large">特大</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">界面密度</label>
                    <select
                      value={themeContext.density}
                      onChange={e => themeContext.setDensity(e.target.value)}
                      className="w-full px-3 py-2 border border rounded-md bg-background"
                    >
                      <option value="compact">紧凑</option>
                      <option value="comfortable">舒适</option>
                      <option value="spacious">宽松</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">动画效果</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={themeContext.animationsEnabled}
                        onChange={e =>
                          themeContext.setAnimationsEnabled(e.target.checked)
                        }
                        className="rounded"
                      />
                      <span className="text-sm">启用动画</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="language" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>语言设置</span>
                </CardTitle>
                <CardDescription>
                  当前语言:{' '}
                  {languageContext.language === 'zh-CN'
                    ? '简体中文'
                    : 'English'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {languagePresets.map(preset => (
                    <Button
                      key={preset.code}
                      variant={
                        languageContext.language === preset.code
                          ? 'default'
                          : 'outline'
                      }
                      onClick={() => languageContext.setLanguage(preset.code)}
                      className="flex items-center space-x-3 h-auto p-4"
                    >
                      <span className="text-2xl">{preset.flag}</span>
                      <div className="text-left">
                        <div className="font-medium">{preset.name}</div>
                        <div className="text-sm opacity-70">{preset.code}</div>
                      </div>
                      {languageContext.language === preset.code && (
                        <CheckCircle className="h-4 w-4 ml-auto" />
                      )}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>时间格式</CardTitle>
                <CardDescription>选择时间显示格式</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-4">
                  <Button
                    variant={
                      languageContext.timeFormat === '24h'
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() => languageContext.setTimeFormat('24h')}
                  >
                    24小时制
                  </Button>
                  <Button
                    variant={
                      languageContext.timeFormat === '12h'
                        ? 'default'
                        : 'outline'
                    }
                    onClick={() => languageContext.setTimeFormat('12h')}
                  >
                    12小时制
                  </Button>
                </div>
                <div className="mt-4 p-3 bg-muted rounded">
                  当前时间: {languageContext.formatTime(new Date())}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>货币设置</CardTitle>
                <CardDescription>配置默认货币</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex space-x-4">
                    <select
                      value={languageContext.currency}
                      onChange={e =>
                        languageContext.setCurrency(e.target.value)
                      }
                      className="px-3 py-2 border border rounded-md bg-background"
                    >
                      <option value="CNY">人民币 (CNY)</option>
                      <option value="USD">美元 (USD)</option>
                      <option value="EUR">欧元 (EUR)</option>
                      <option value="JPY">日元 (JPY)</option>
                    </select>
                    <input
                      type="text"
                      value={languageContext.currencySymbol}
                      onChange={e =>
                        languageContext.setCurrencySymbol(e.target.value)
                      }
                      className="px-3 py-2 border border rounded-md bg-background w-20"
                      placeholder="¥"
                    />
                  </div>
                  <div className="p-3 bg-muted rounded">
                    示例: {languageContext.formatCurrency(1234.56)}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card>
          <CardHeader>
            <CardTitle>保存设置</CardTitle>
            <CardDescription>保存您的个性化设置到本地存储</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => {
                themeContext.saveSettings();
                languageContext.saveSettings();
              }}
              className="w-full"
            >
              保存所有设置
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>主题切换会立即生效，设置会保存在浏览器本地存储中</p>
          <p>刷新页面后设置会自动恢复</p>
        </div>
      </div>
    </div>
  );
}
