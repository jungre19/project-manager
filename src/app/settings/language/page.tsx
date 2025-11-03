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
import { useLanguage } from '@/contexts/LanguageContext';
import {
  ArrowLeft,
  Languages,
  Settings,
  Save,
  Globe,
  Clock,
  Calendar,
  Coins,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

interface LanguageSettings {
  defaultLanguage: string;
  fallbackLanguage: string;
  enableAutoDetection: boolean;
  showLanguageSelector: boolean;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  timezone: string;
  numberFormat: string;
  currency: string;
  currencySymbol: string;
}

interface SupportedLanguage {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  rtl: boolean;
  dateFormat: string;
  timeFormat: string;
}

interface LanguageResponse {
  settings: LanguageSettings;
  supportedLanguages: SupportedLanguage[];
}

export default function LanguageSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const languageContext = useLanguage();

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [supportedLanguages, setSupportedLanguages] = useState<
    SupportedLanguage[]
  >([]);

  // 使用语言上下文的设置
  const settings = {
    defaultLanguage: languageContext.language,
    fallbackLanguage: 'en-US',
    enableAutoDetection: true,
    showLanguageSelector: true,
    dateFormat: languageContext.dateFormat,
    timeFormat: languageContext.timeFormat,
    timezone: languageContext.timezone,
    numberFormat: languageContext.language === 'zh-CN' ? 'zh-CN' : 'en-US',
    currency: languageContext.currency,
    currencySymbol: languageContext.currencySymbol,
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchLanguageSettings();
  }, [session, status, router]);

  const fetchLanguageSettings = async () => {
    try {
      const response = await fetch('/api/settings/language/config');
      if (response.ok) {
        const data: LanguageResponse = await response.json();
        // 使用LanguageContext的方法来设置从API获取的设置
        languageContext.setLanguage(data.settings.defaultLanguage || 'zh-CN');
        languageContext.setTimeFormat(data.settings.timeFormat || '24h');
        languageContext.setDateFormat(data.settings.dateFormat || 'YYYY-MM-DD');
        languageContext.setTimezone(data.settings.timezone || 'Asia/Shanghai');
        languageContext.setCurrency(data.settings.currency || 'CNY');
        languageContext.setCurrencySymbol(data.settings.currencySymbol || '¥');
        setSupportedLanguages(data.supportedLanguages);
      }
    } catch (error) {
      console.error('Error fetching language settings:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      // 使用LanguageContext的saveSettings方法
      await languageContext.saveSettings();
      setMessage({ type: 'success', text: '语言设置已成功保存' });
    } catch (error) {
      console.error('Error saving language settings:', error);
      setMessage({ type: 'error', text: '保存设置失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const target = e.target as HTMLInputElement;

    // 使用LanguageContext的方法来更新设置
    switch (name) {
      case 'defaultLanguage':
        languageContext.setLanguage(value);
        break;
      case 'timeFormat':
        languageContext.setTimeFormat(value as '12h' | '24h');
        break;
      case 'dateFormat':
        languageContext.setDateFormat(value);
        break;
      case 'timezone':
        languageContext.setTimezone(value);
        break;
      case 'currency':
        languageContext.setCurrency(value);
        break;
      case 'currencySymbol':
        languageContext.setCurrencySymbol(value);
        break;
    }
  };

  if (status === 'loading' || fetchLoading || languageContext.isLoading) {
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
          <p className="text-gray-600 mb-6">只有管理员可以访问语言设置</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

  const commonTimezones = [
    'Asia/Shanghai',
    'Asia/Tokyo',
    'Asia/Seoul',
    'Asia/Singapore',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'America/New_York',
    'America/Los_Angeles',
    'America/Chicago',
    'Australia/Sydney',
    'UTC',
  ];

  const commonCurrencies = [
    { code: 'CNY', symbol: '¥', name: '人民币' },
    { code: 'USD', symbol: '$', name: '美元' },
    { code: 'EUR', symbol: '€', name: '欧元' },
    { code: 'GBP', symbol: '£', name: '英镑' },
    { code: 'JPY', symbol: '¥', name: '日元' },
    { code: 'KRW', symbol: '₩', name: '韩元' },
    { code: 'HKD', symbol: 'HK$', name: '港币' },
    { code: 'TWD', symbol: 'NT$', name: '新台币' },
  ];

  const dateFormats = [
    { value: 'YYYY-MM-DD', label: '2024-01-15', example: '2024-01-15' },
    { value: 'DD/MM/YYYY', label: '15/01/2024', example: '15/01/2024' },
    { value: 'MM/DD/YYYY', label: '01/15/2024', example: '01/15/2024' },
    { value: 'DD.MM.YYYY', label: '15.01.2024', example: '15.01.2024' },
    { value: 'YYYY/MM/DD', label: '2024/01/15', example: '2024/01/15' },
    {
      value: 'YYYY. MM. DD.',
      label: '2024. 01. 15.',
      example: '2024. 01. 15.',
    },
  ];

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
              <h1 className="text-3xl font-bold text-gray-900">语言设置</h1>
              <p className="text-gray-600 mt-1">
                配置系统的语言、地区和格式化选项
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger
              value="general"
              className="flex items-center space-x-2"
            >
              <Globe className="h-4 w-4" />
              <span>语言设置</span>
            </TabsTrigger>
            <TabsTrigger
              value="formats"
              className="flex items-center space-x-2"
            >
              <Calendar className="h-4 w-4" />
              <span>格式化</span>
            </TabsTrigger>
            <TabsTrigger
              value="regional"
              className="flex items-center space-x-2"
            >
              <Coins className="h-4 w-4" />
              <span>地区设置</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* 语言选择 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Languages className="h-5 w-5" />
                  <span>语言选择</span>
                </CardTitle>
                <CardDescription>设置系统的默认语言和回退语言</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="defaultLanguage">默认语言</Label>
                  <select
                    id="defaultLanguage"
                    name="defaultLanguage"
                    value={settings.defaultLanguage}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {supportedLanguages.map(language => (
                      <option key={language.code} value={language.code}>
                        {language.flag} {language.nativeName} ({language.name})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">
                    系统界面的默认显示语言
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fallbackLanguage">回退语言</Label>
                  <select
                    id="fallbackLanguage"
                    name="fallbackLanguage"
                    value={settings.fallbackLanguage}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {supportedLanguages.map(language => (
                      <option key={language.code} value={language.code}>
                        {language.flag} {language.nativeName} ({language.name})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">
                    当默认语言不可用时使用的回退语言
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">自动检测语言</Label>
                      <p className="text-sm text-gray-500">
                        根据用户的浏览器设置自动选择语言
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="enableAutoDetection"
                      checked={settings.enableAutoDetection}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">显示语言选择器</Label>
                      <p className="text-sm text-gray-500">
                        在界面上显示语言切换选项
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      name="showLanguageSelector"
                      checked={settings.showLanguageSelector}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 支持的语言列表 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Globe className="h-5 w-5" />
                  <span>支持的语言</span>
                </CardTitle>
                <CardDescription>系统当前支持的语言列表</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {supportedLanguages.map(language => (
                    <div
                      key={language.code}
                      className={`p-4 border rounded-lg ${
                        language.code === settings.defaultLanguage
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{language.flag}</span>
                        <div>
                          <div className="font-medium">
                            {language.nativeName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {language.name}
                          </div>
                          <div className="text-xs text-gray-400">
                            {language.code}
                          </div>
                        </div>
                        {language.code === settings.defaultLanguage && (
                          <Badge variant="outline" className="ml-auto">
                            默认
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="formats" className="space-y-6">
            {/* 日期和时间格式 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>日期和时间格式</span>
                </CardTitle>
                <CardDescription>配置日期和时间的显示格式</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="dateFormat">日期格式</Label>
                  <select
                    id="dateFormat"
                    name="dateFormat"
                    value={settings.dateFormat}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {dateFormats.map(format => (
                      <option key={format.value} value={format.value}>
                        {format.label} ({format.example})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">选择日期的显示格式</p>
                </div>

                <div className="space-y-2">
                  <Label>时间格式</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <input
                        type="radio"
                        id="time-24h"
                        name="timeFormat"
                        value="24h"
                        checked={settings.timeFormat === '24h'}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <label
                        htmlFor="time-24h"
                        className="flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-colors peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:bg-gray-50"
                      >
                        <div className="text-center">
                          <div className="font-medium">24小时制</div>
                          <div className="text-sm text-gray-500">14:30</div>
                        </div>
                      </label>
                    </div>
                    <div className="relative">
                      <input
                        type="radio"
                        id="time-12h"
                        name="timeFormat"
                        value="12h"
                        checked={settings.timeFormat === '12h'}
                        onChange={handleInputChange}
                        className="sr-only peer"
                      />
                      <label
                        htmlFor="time-12h"
                        className="flex items-center justify-center p-4 border rounded-lg cursor-pointer transition-colors peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:bg-gray-50"
                      >
                        <div className="text-center">
                          <div className="font-medium">12小时制</div>
                          <div className="text-sm text-gray-500">2:30 PM</div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">时区</Label>
                  <select
                    id="timezone"
                    name="timezone"
                    value={settings.timezone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {commonTimezones.map(timezone => (
                      <option key={timezone} value={timezone}>
                        {timezone}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">选择系统使用的时区</p>
                </div>
              </CardContent>
            </Card>

            {/* 数字格式 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="h-5 w-5" />
                  <span>数字格式</span>
                </CardTitle>
                <CardDescription>配置数字和货币的显示格式</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="numberFormat">数字格式化</Label>
                  <select
                    id="numberFormat"
                    name="numberFormat"
                    value={settings.numberFormat}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="zh-CN">中文 (1,234.56)</option>
                    <option value="en-US">英文 (1,234.56)</option>
                    <option value="de-DE">德文 (1.234,56)</option>
                    <option value="fr-FR">法文 (1 234,56)</option>
                    <option value="ja-JP">日文 (1,234.56)</option>
                  </select>
                  <p className="text-xs text-gray-500">选择数字的格式化规则</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regional" className="space-y-6">
            {/* 货币设置 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Coins className="h-5 w-5" />
                  <span>货币设置</span>
                </CardTitle>
                <CardDescription>配置默认货币和显示符号</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="currency">默认货币</Label>
                  <select
                    id="currency"
                    name="currency"
                    value={settings.currency}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {commonCurrencies.map(currency => (
                      <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name} ({currency.symbol})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">
                    选择系统使用的默认货币
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currencySymbol">货币符号</Label>
                  <Input
                    id="currencySymbol"
                    name="currencySymbol"
                    value={settings.currencySymbol}
                    onChange={handleInputChange}
                    placeholder="¥"
                    maxLength={3}
                  />
                  <p className="text-xs text-gray-500">自定义货币符号显示</p>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-700">
                      预览
                    </span>
                  </div>
                  <div className="mt-2 text-lg">
                    {settings.currencySymbol}1,234.56
                  </div>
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
