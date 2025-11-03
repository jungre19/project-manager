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
import {
  ArrowLeft,
  Shield,
  Save,
  Key,
  Users,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Lock,
  Smartphone,
} from 'lucide-react';

interface SecuritySettings {
  passwordMinLength: number;
  passwordRequireUppercase: boolean;
  passwordRequireLowercase: boolean;
  passwordRequireNumbers: boolean;
  passwordRequireSpecialChars: boolean;
  sessionTimeoutMinutes: number;
  maxLoginAttempts: number;
  lockoutDurationMinutes: number;
  twoFactorEnabled: boolean;
  ipWhitelistEnabled: boolean;
  allowedIPs: string[];
  auditLogEnabled: boolean;
}

export default function SecuritySettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState<SecuritySettings>({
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

    fetchSecuritySettings();
  }, [session, status, router]);

  const fetchSecuritySettings = async () => {
    try {
      const response = await fetch('/api/settings/security/config');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching security settings:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await fetch('/api/settings/security/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: '安全设置已成功保存' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || '保存设置失败' });
      }
    } catch (error) {
      console.error('Error saving security settings:', error);
      setMessage({ type: 'error', text: '保存设置失败' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? checked
          : type === 'number'
            ? Number(value)
            : value,
    }));
  };

  const handleIPsChange = (value: string) => {
    const ips = value
      .split(',')
      .map(ip => ip.trim())
      .filter(ip => ip);
    setSettings(prev => ({ ...prev, allowedIPs: ips }));
  };

  const getPasswordStrength = () => {
    let strength = 0;
    if (settings.passwordMinLength >= 8) strength++;
    if (settings.passwordRequireUppercase) strength++;
    if (settings.passwordRequireLowercase) strength++;
    if (settings.passwordRequireNumbers) strength++;
    if (settings.passwordRequireSpecialChars) strength++;

    const levels = ['很弱', '弱', '中等', '强', '很强'];
    const colors = [
      'text-red-600',
      'text-orange-600',
      'text-yellow-600',
      'text-green-600',
      'text-green-700',
    ];

    return {
      level: levels[strength - 1] || '很弱',
      color: colors[strength - 1] || 'text-red-600',
      percentage: (strength / 5) * 100,
    };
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
          <p className="text-gray-600 mb-6">只有管理员可以访问安全设置</p>
          <Button onClick={() => router.push('/dashboard')}>返回仪表板</Button>
        </div>
      </Layout>
    );
  }

  const passwordStrength = getPasswordStrength();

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
              <h1 className="text-3xl font-bold text-gray-900">安全设置</h1>
              <p className="text-gray-600 mt-1">配置系统的安全策略和访问控制</p>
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
          {/* 密码策略 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Key className="h-5 w-5" />
                <span>密码策略</span>
              </CardTitle>
              <CardDescription>设置用户密码的复杂度要求</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="passwordMinLength">最小密码长度</Label>
                  <Input
                    id="passwordMinLength"
                    name="passwordMinLength"
                    type="number"
                    value={settings.passwordMinLength}
                    onChange={handleInputChange}
                    min="6"
                    max="32"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sessionTimeoutMinutes">
                    会话超时时间 (分钟)
                  </Label>
                  <Input
                    id="sessionTimeoutMinutes"
                    name="sessionTimeoutMinutes"
                    type="number"
                    value={settings.sessionTimeoutMinutes}
                    onChange={handleInputChange}
                    min="5"
                    max="1440"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="passwordRequireUppercase"
                      className="font-medium"
                    >
                      要求大写字母
                    </Label>
                    <p className="text-sm text-gray-500">
                      密码必须包含至少一个大写字母
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="passwordRequireUppercase"
                    name="passwordRequireUppercase"
                    checked={settings.passwordRequireUppercase}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="passwordRequireLowercase"
                      className="font-medium"
                    >
                      要求小写字母
                    </Label>
                    <p className="text-sm text-gray-500">
                      密码必须包含至少一个小写字母
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="passwordRequireLowercase"
                    name="passwordRequireLowercase"
                    checked={settings.passwordRequireLowercase}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="passwordRequireNumbers"
                      className="font-medium"
                    >
                      要求数字
                    </Label>
                    <p className="text-sm text-gray-500">
                      密码必须包含至少一个数字
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="passwordRequireNumbers"
                    name="passwordRequireNumbers"
                    checked={settings.passwordRequireNumbers}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label
                      htmlFor="passwordRequireSpecialChars"
                      className="font-medium"
                    >
                      要求特殊字符
                    </Label>
                    <p className="text-sm text-gray-500">
                      密码必须包含至少一个特殊字符 (!@#$%^&*)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="passwordRequireSpecialChars"
                    name="passwordRequireSpecialChars"
                    checked={settings.passwordRequireSpecialChars}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    密码强度等级
                  </span>
                  <span
                    className={`text-sm font-bold ${passwordStrength.color}`}
                  >
                    {passwordStrength.level}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${passwordStrength.percentage}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 登录安全 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lock className="h-5 w-5" />
                <span>登录安全</span>
              </CardTitle>
              <CardDescription>配置登录验证和账户保护措施</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="maxLoginAttempts">最大登录尝试次数</Label>
                  <Input
                    id="maxLoginAttempts"
                    name="maxLoginAttempts"
                    type="number"
                    value={settings.maxLoginAttempts}
                    onChange={handleInputChange}
                    min="3"
                    max="10"
                  />
                  <p className="text-xs text-gray-500">超过此次数将锁定账户</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lockoutDurationMinutes">
                    锁定持续时间 (分钟)
                  </Label>
                  <Input
                    id="lockoutDurationMinutes"
                    name="lockoutDurationMinutes"
                    type="number"
                    value={settings.lockoutDurationMinutes}
                    onChange={handleInputChange}
                    min="5"
                    max="1440"
                  />
                  <p className="text-xs text-gray-500">账户锁定的时间长度</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="twoFactorEnabled" className="font-medium">
                      双因素认证
                    </Label>
                    <p className="text-sm text-gray-500">
                      启用双因素认证增强安全性
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="twoFactorEnabled"
                    name="twoFactorEnabled"
                    checked={settings.twoFactorEnabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auditLogEnabled" className="font-medium">
                      审计日志
                    </Label>
                    <p className="text-sm text-gray-500">
                      记录所有用户操作和安全事件
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    id="auditLogEnabled"
                    name="auditLogEnabled"
                    checked={settings.auditLogEnabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* IP白名单 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>IP 访问控制</span>
              </CardTitle>
              <CardDescription>限制特定IP地址访问管理系统</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="ipWhitelistEnabled" className="font-medium">
                    启用IP白名单
                  </Label>
                  <p className="text-sm text-gray-500">
                    只允许指定IP地址访问系统
                  </p>
                </div>
                <input
                  type="checkbox"
                  id="ipWhitelistEnabled"
                  name="ipWhitelistEnabled"
                  checked={settings.ipWhitelistEnabled}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </div>

              {settings.ipWhitelistEnabled && (
                <div className="space-y-2">
                  <Label htmlFor="allowedIPs">允许的IP地址</Label>
                  <Input
                    id="allowedIPs"
                    value={settings.allowedIPs.join(', ')}
                    onChange={e => handleIPsChange(e.target.value)}
                    placeholder="192.168.1.1, 10.0.0.1"
                  />
                  <p className="text-xs text-gray-500">
                    用逗号分隔多个IP地址，支持CIDR格式 (如: 192.168.1.0/24)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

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
      </div>
    </Layout>
  );
}
