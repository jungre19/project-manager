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
import {
  ArrowLeft,
  Bell,
  Mail,
  Settings,
  Save,
  Clock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  FileText,
  Send,
  Smartphone,
} from 'lucide-react';

interface NotificationSettings {
  emailNotifications: {
    projectCreated: boolean;
    projectUpdated: boolean;
    requirementCreated: boolean;
    requirementUpdated: boolean;
    scheduleUpdated: boolean;
    deadlineReminder: boolean;
    teamMemberAdded: boolean;
    systemMaintenance: boolean;
  };
  inAppNotifications: {
    projectCreated: boolean;
    projectUpdated: boolean;
    requirementCreated: boolean;
    requirementUpdated: boolean;
    scheduleUpdated: boolean;
    deadlineReminder: boolean;
    teamMemberAdded: boolean;
    systemMaintenance: boolean;
  };
  notificationFrequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  emailSettings: {
    fromName: string;
    fromEmail: string;
    replyTo: string;
  };
}

interface NotificationTemplate {
  id: string;
  name: string;
  subject: string;
  type: string;
  content: string;
  variables: string[];
  enabled: boolean;
}

export default function NotificationSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [settings, setSettings] = useState<NotificationSettings>({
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
    notificationFrequency: 'immediate',
    quietHoursEnabled: false,
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00',
    emailSettings: {
      fromName: '项目管理系统',
      fromEmail: 'noreply@projectmanager.com',
      replyTo: 'support@projectmanager.com',
    },
  });

  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null);
  const [templateContent, setTemplateContent] = useState('');

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchNotificationSettings();
    fetchNotificationTemplates();
  }, [session, status, router]);

  const fetchNotificationSettings = async () => {
    try {
      const response = await fetch('/api/settings/notifications/config');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching notification settings:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchNotificationTemplates = async () => {
    try {
      const response = await fetch('/api/settings/notifications/templates');
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      console.error('Error fetching notification templates:', error);
    } finally {
      setTemplatesLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings/notifications/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '通知设置已成功保存' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '保存设置失败' });
      }
    } catch (error) {
      console.error('Error saving notification settings:', error);
      setMessage({ type: 'error', text: '保存设置失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    const nameParts = name.split('.');

    setSettings(prev => {
      const updated = { ...prev };
      let current: any = updated;

      for (let i = 0; i < nameParts.length - 1; i++) {
        current = current[nameParts[i]];
      }

      current[nameParts[nameParts.length - 1]] =
        type === 'checkbox' ? checked : value;
      return updated;
    });
  };

  const handleTemplateSave = async (templateId: string) => {
    try {
      const template = templates.find(t => t.id === templateId);
      if (!template) return;

      const response = await fetch('/api/settings/notifications/templates', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          content: templateContent,
          subject: template.subject,
          enabled: template.enabled,
        }),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '通知模板已成功更新' });
        setEditingTemplate(null);
        fetchNotificationTemplates();
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '更新模板失败' });
      }
    } catch (error) {
      console.error('Error updating template:', error);
      setMessage({ type: 'error', text: '更新模板失败' });
    }
  };

  const toggleTemplateEnabled = async (templateId: string) => {
    try {
      const template = templates.find(t => t.id === templateId);
      if (!template) return;

      const response = await fetch('/api/settings/notifications/templates', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          enabled: !template.enabled,
        }),
      });

      if (response.ok) {
        fetchNotificationTemplates();
      }
    } catch (error) {
      console.error('Error toggling template:', error);
    }
  };

  if (status === 'loading' || fetchLoading || templatesLoading) {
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
          <p className="text-gray-600 mb-6">只有管理员可以访问通知设置</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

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
              <h1 className="text-3xl font-bold text-gray-900">通知设置</h1>
              <p className="text-gray-600 mt-1">配置系统的通知方式和内容</p>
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
              <Settings className="h-4 w-4" />
              <span>通用设置</span>
            </TabsTrigger>
            <TabsTrigger
              value="templates"
              className="flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>通知模板</span>
            </TabsTrigger>
            <TabsTrigger value="email" className="flex items-center space-x-2">
              <Mail className="h-4 w-4" />
              <span>邮件配置</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* 通知方式 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="h-5 w-5" />
                  <span>通知方式</span>
                </CardTitle>
                <CardDescription>选择接收通知的方式</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">邮件通知</Label>
                      <p className="text-sm text-gray-500">
                        通过邮件接收系统通知
                      </p>
                    </div>
                    <Badge variant="outline" className="text-blue-600">
                      已启用
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="font-medium">应用内通知</Label>
                      <p className="text-sm text-gray-500">
                        在系统内显示实时通知
                      </p>
                    </div>
                    <Badge variant="outline" className="text-blue-600">
                      已启用
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notificationFrequency">通知频率</Label>
                  <select
                    id="notificationFrequency"
                    name="notificationFrequency"
                    value={settings.notificationFrequency}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="immediate">立即通知</option>
                    <option value="hourly">每小时汇总</option>
                    <option value="daily">每日汇总</option>
                    <option value="weekly">每周汇总</option>
                  </select>
                </div>
              </CardContent>
            </Card>

            {/* 免打扰时间 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>免打扰时间</span>
                </CardTitle>
                <CardDescription>设置不接收通知的时间段</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="quietHoursEnabled" className="font-medium">
                      启用免打扰时间
                    </Label>
                    <p className="text-sm text-gray-500">
                      在指定时间段内不接收通知
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="quietHoursEnabled"
                    name="quietHoursEnabled"
                    checked={settings.quietHoursEnabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                {settings.quietHoursEnabled && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="quietHoursStart">开始时间</Label>
                      <Input
                        id="quietHoursStart"
                        name="quietHoursStart"
                        type="time"
                        value={settings.quietHoursStart}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="quietHoursEnd">结束时间</Label>
                      <Input
                        id="quietHoursEnd"
                        name="quietHoursEnd"
                        type="time"
                        value={settings.quietHoursEnd}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 通知类型 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Smartphone className="h-5 w-5" />
                  <span>通知类型</span>
                </CardTitle>
                <CardDescription>选择需要接收的通知类型</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium mb-4 flex items-center space-x-2">
                      <Mail className="h-4 w-4" />
                      <span>邮件通知</span>
                    </h4>
                    <div className="space-y-3">
                      {Object.entries(settings.emailNotifications).map(
                        ([key, value]) => {
                          const labels: Record<string, string> = {
                            projectCreated: '项目创建',
                            projectUpdated: '项目更新',
                            requirementCreated: '需求创建',
                            requirementUpdated: '需求更新',
                            scheduleUpdated: '排期更新',
                            deadlineReminder: '截止日期提醒',
                            teamMemberAdded: '团队成员加入',
                            systemMaintenance: '系统维护',
                          };
                          return (
                            <div
                              key={key}
                              className="flex items-center justify-between"
                            >
                              <Label className="text-sm">{labels[key]}</Label>
                              <input
                                type="checkbox"
                                name={`emailNotifications.${key}`}
                                checked={value}
                                onChange={handleInputChange}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-4 flex items-center space-x-2">
                      <Bell className="h-4 w-4" />
                      <span>应用内通知</span>
                    </h4>
                    <div className="space-y-3">
                      {Object.entries(settings.inAppNotifications).map(
                        ([key, value]) => {
                          const labels: Record<string, string> = {
                            projectCreated: '项目创建',
                            projectUpdated: '项目更新',
                            requirementCreated: '需求创建',
                            requirementUpdated: '需求更新',
                            scheduleUpdated: '排期更新',
                            deadlineReminder: '截止日期提醒',
                            teamMemberAdded: '团队成员加入',
                            systemMaintenance: '系统维护',
                          };
                          return (
                            <div
                              key={key}
                              className="flex items-center justify-between"
                            >
                              <Label className="text-sm">{labels[key]}</Label>
                              <input
                                type="checkbox"
                                name={`inAppNotifications.${key}`}
                                checked={value}
                                onChange={handleInputChange}
                                className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="templates" className="space-y-6">
            <div className="space-y-4">
              {templates.map(template => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg">
                          {template.name}
                        </CardTitle>
                        <CardDescription>{template.subject}</CardDescription>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleTemplateEnabled(template.id)}
                        >
                          {template.enabled ? '禁用' : '启用'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingTemplate(template.id);
                            setTemplateContent(template.content);
                          }}
                        >
                          编辑
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {editingTemplate === template.id ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor={`subject-${template.id}`}>
                            邮件主题
                          </Label>
                          <Input
                            id={`subject-${template.id}`}
                            value={template.subject}
                            onChange={e => {
                              setTemplates(prev =>
                                prev.map(t =>
                                  t.id === template.id
                                    ? { ...t, subject: e.target.value }
                                    : t
                                )
                              );
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`content-${template.id}`}>
                            邮件内容
                          </Label>
                          <textarea
                            id={`content-${template.id}`}
                            value={templateContent}
                            onChange={e => setTemplateContent(e.target.value)}
                            rows={8}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            onClick={() => handleTemplateSave(template.id)}
                            size="sm"
                          >
                            保存
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setEditingTemplate(null)}
                            size="sm"
                          >
                            取消
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600 whitespace-pre-line">
                          {template.content}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {template.variables.map(variable => (
                            <Badge
                              key={variable}
                              variant="outline"
                              className="text-xs"
                            >
                              {variable}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="email" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Mail className="h-5 w-5" />
                  <span>邮件服务器配置</span>
                </CardTitle>
                <CardDescription>配置系统发送邮件的基本信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="fromName">发件人名称</Label>
                  <Input
                    id="fromName"
                    name="emailSettings.fromName"
                    value={settings.emailSettings.fromName}
                    onChange={handleInputChange}
                    placeholder="项目管理系统"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fromEmail">发件人邮箱</Label>
                  <Input
                    id="fromEmail"
                    name="emailSettings.fromEmail"
                    type="email"
                    value={settings.emailSettings.fromEmail}
                    onChange={handleInputChange}
                    placeholder="noreply@projectmanager.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="replyTo">回复邮箱</Label>
                  <Input
                    id="replyTo"
                    name="emailSettings.replyTo"
                    type="email"
                    value={settings.emailSettings.replyTo}
                    onChange={handleInputChange}
                    placeholder="support@projectmanager.com"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Send className="h-5 w-5" />
                  <span>测试邮件</span>
                </CardTitle>
                <CardDescription>发送测试邮件验证配置</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="testEmail">测试邮箱地址</Label>
                    <Input
                      id="testEmail"
                      type="email"
                      placeholder="test@example.com"
                    />
                  </div>
                  <Button variant="outline">
                    <Send className="h-4 w-4 mr-2" />
                    发送测试邮件
                  </Button>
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
