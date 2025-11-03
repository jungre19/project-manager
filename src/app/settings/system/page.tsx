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
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  ArrowLeft,
  Settings,
  Save,
  RotateCcw,
  Download,
  Upload,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';

interface SystemConfig {
  siteName: string;
  siteDescription: string;
  adminEmail: string;
  maxFileSize: number;
  allowedFileTypes: string[];
  sessionTimeout: number;
  maintenanceMode: boolean;
  registrationEnabled: boolean;
  emailNotificationsEnabled: boolean;
}

export default function SystemSettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [config, setConfig] = useState<SystemConfig>({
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
  });
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (status === 'loading') return;
    if (!session || session.user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    fetchConfig();
  }, [session, status, router]);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/settings/system/config');
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      }
    } catch (error) {
      console.error('Error fetching config:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings/system/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '系统配置已成功保存' });
      } else {
        setMessage({ type: 'error', text: '保存配置失败' });
      }
    } catch (error) {
      console.error('Error saving config:', error);
      setMessage({ type: 'error', text: '保存配置失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    if (confirm('确定要重置为默认配置吗？')) {
      setConfig({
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
      });
      setMessage({ type: 'success', text: '已重置为默认配置' });
    }
  };

  const handleExportConfig = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'system-config.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? checked
          : type === 'number'
            ? Number(value)
            : value,
    }));
  };

  if (status === 'loading' || fetchLoading) {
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
          <p className="text-gray-600 mb-6">只有管理员可以访问系统设置</p>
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
              <h1 className="text-3xl font-bold text-gray-900">系统配置</h1>
              <p className="text-gray-600 mt-1">配置系统的基本参数和运行设置</p>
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

        <div className="space-y-6">
          {/* 基本设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>基本设置</span>
              </CardTitle>
              <CardDescription>配置系统的基本信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="siteName">网站名称</Label>
                  <Input
                    id="siteName"
                    name="siteName"
                    value={config.siteName}
                    onChange={handleInputChange}
                    placeholder="输入网站名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adminEmail">管理员邮箱</Label>
                  <Input
                    id="adminEmail"
                    name="adminEmail"
                    type="email"
                    value={config.adminEmail}
                    onChange={handleInputChange}
                    placeholder="admin@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription">网站描述</Label>
                <Textarea
                  id="siteDescription"
                  name="siteDescription"
                  value={config.siteDescription}
                  onChange={handleInputChange}
                  placeholder="输入网站描述"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* 文件上传设置 */}
          <Card>
            <CardHeader>
              <CardTitle>文件上传设置</CardTitle>
              <CardDescription>配置文件上传的限制和规则</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxFileSize">最大文件大小 (MB)</Label>
                  <Input
                    id="maxFileSize"
                    name="maxFileSize"
                    type="number"
                    value={config.maxFileSize}
                    onChange={handleInputChange}
                    min="1"
                    max="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeout">会话超时时间 (小时)</Label>
                  <Input
                    id="sessionTimeout"
                    name="sessionTimeout"
                    type="number"
                    value={config.sessionTimeout}
                    onChange={handleInputChange}
                    min="1"
                    max="168"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="allowedFileTypes">允许的文件类型</Label>
                <Textarea
                  id="allowedFileTypes"
                  name="allowedFileTypes"
                  value={config.allowedFileTypes.join(', ')}
                  onChange={e =>
                    setConfig(prev => ({
                      ...prev,
                      allowedFileTypes: e.target.value
                        .split(',')
                        .map(ext => ext.trim()),
                    }))
                  }
                  placeholder=".pdf, .doc, .docx, .xls, .xlsx, .png, .jpg, .jpeg"
                  rows={3}
                />
                <p className="text-sm text-gray-500">
                  用逗号分隔文件扩展名，例如: .pdf, .doc, .png
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 系统功能开关 */}
          <Card>
            <CardHeader>
              <CardTitle>系统功能开关</CardTitle>
              <CardDescription>启用或禁用系统的各项功能</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="maintenanceMode" className="font-medium">
                      维护模式
                    </Label>
                    <p className="text-sm text-gray-500">
                      启用后，只有管理员可以访问系统
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="maintenanceMode"
                    name="maintenanceMode"
                    checked={config.maintenanceMode}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="registrationEnabled"
                      className="font-medium"
                    >
                      用户注册
                    </Label>
                    <p className="text-sm text-gray-500">
                      允许新用户自行注册账户
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="registrationEnabled"
                    name="registrationEnabled"
                    checked={config.registrationEnabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="emailNotificationsEnabled"
                      className="font-medium"
                    >
                      邮件通知
                    </Label>
                    <p className="text-sm text-gray-500">
                      启用系统邮件通知功能
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="emailNotificationsEnabled"
                    name="emailNotificationsEnabled"
                    checked={config.emailNotificationsEnabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 操作按钮 */}
          <div className="flex items-center justify-between pt-6 border-t">
            <div className="flex space-x-3">
              <Button
                variant="outline"
                onClick={handleExportConfig}
                className="flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>导出配置</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleReset}
                className="flex items-center space-x-2"
              >
                <RotateCcw className="h-4 w-4" />
                <span>重置默认</span>
              </Button>
            </div>
            <Button
              onClick={handleSave}
              disabled={loading}
              className="flex items-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>{loading ? '保存中...' : '保存配置'}</span>
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
