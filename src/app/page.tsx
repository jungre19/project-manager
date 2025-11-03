'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogIn, Shield, Users } from 'lucide-react';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (status === 'authenticated') {
    return null; // Will redirect to dashboard
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            企业项目管理系统
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            专业的项目管理平台，助力企业高效协作、精准排期、成功交付
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📋 项目管理
              </CardTitle>
              <CardDescription>
                全面管理企业项目，从立项到交付的全生命周期管理
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• 项目创建与配置</li>
                <li>• 项目状态跟踪</li>
                <li>• 团队成员管理</li>
                <li>• 项目进度监控</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📝 需求管理
              </CardTitle>
              <CardDescription>
                精细化需求管理，确保产品功能符合用户预期
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• 需求收集与整理</li>
                <li>• 需求优先级排序</li>
                <li>• 需求状态跟踪</li>
                <li>• 需求变更管理</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                📅 排期规划
              </CardTitle>
              <CardDescription>
                科学合理的工作排期，提升团队工作效率
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>• 甘特图可视化</li>
                <li>• 任务时间分配</li>
                <li>• 资源负载均衡</li>
                <li>• 里程碑管理</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 登录提示区域 */}
        <Card className="max-w-2xl mx-auto mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2">
              <Shield className="h-5 w-5" />
              系统已启用用户认证
            </CardTitle>
            <CardDescription>
              请登录系统以访问完整的项目管理功能
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              登录后您可以管理项目、跟踪需求、安排排期，并与团队成员协作。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/login">
                <Button className="w-full sm:w-auto">
                  <LogIn className="h-4 w-4 mr-2" />
                  立即登录
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* 演示账户信息 */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              演示账户
            </CardTitle>
            <CardDescription>使用以下演示账户体验系统功能</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">管理员账户</h4>
                <div className="bg-red-50 p-3 rounded border border-red-200">
                  <p>
                    <strong>邮箱:</strong> admin@example.com
                  </p>
                  <p>
                    <strong>密码:</strong> admin 或 password
                  </p>
                  <p className="text-xs text-gray-600 mt-1">拥有系统全部权限</p>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">项目经理账户</h4>
                <div className="bg-blue-50 p-3 rounded border border-blue-200">
                  <p>
                    <strong>邮箱:</strong> manager@example.com
                  </p>
                  <p>
                    <strong>密码:</strong> manager 或 password
                  </p>
                  <p className="text-xs text-gray-600 mt-1">可管理项目和团队</p>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">团队成员账户</h4>
                <div className="bg-green-50 p-3 rounded border border-green-200">
                  <p>
                    <strong>邮箱:</strong> member@example.com
                  </p>
                  <p>
                    <strong>密码:</strong> member 或 password
                  </p>
                  <p className="text-xs text-gray-600 mt-1">可查看分配的任务</p>
                </div>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-gray-900">更多账户</h4>
                <div className="bg-gray-50 p-3 rounded border border-gray-200">
                  <p>
                    <strong>邮箱:</strong> product@example.com
                  </p>
                  <p>
                    <strong>邮箱:</strong> designer@example.com
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    密码：邮箱前缀或 password
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
