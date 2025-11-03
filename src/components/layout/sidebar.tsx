'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  FolderOpen,
  FileText,
  Calendar,
  Users,
  Settings,
  PlusCircle,
} from 'lucide-react';

const navigation = [
  { name: '概览', href: '/', icon: LayoutDashboard },
  { name: '项目管理', href: '/projects', icon: FolderOpen },
  { name: '需求管理', href: '/requirements', icon: FileText },
  { name: '排期管理', href: '/schedule', icon: Calendar },
  { name: '团队管理', href: '/team', icon: Users },
  { name: '系统设置', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-gray-50 border-r min-h-screen">
      <div className="p-6">
        <div className="space-y-6">
          <div>
            <Link
              href="/projects/new"
              className={cn(
                'flex items-center space-x-2 text-sm font-medium rounded-lg px-3 py-2 bg-blue-600 text-white hover:bg-blue-700 transition-colors'
              )}
            >
              <PlusCircle className="h-4 w-4" />
              <span>新建项目</span>
            </Link>
          </div>

          <nav className="space-y-1">
            {navigation.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 text-sm font-medium rounded-lg px-3 py-2 transition-colors',
                    isActive
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
