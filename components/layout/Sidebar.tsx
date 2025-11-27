'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  BookOpen, 
  Settings, 
  BarChart3,
  CheckSquare,
  MessageSquare,
  Upload,
  Eye,
  UserCheck,
  Calendar,
  Archive
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface SidebarProps {
  className?: string;
}

interface NavigationItem {
  title: string;
  href: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navigationItems: NavigationItem[] = [
  {
    title: 'Панель управления',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: [UserRole.AUTHOR, UserRole.REVIEWER, UserRole.EDITOR, UserRole.ADMIN],
  },
  // Author navigation
  {
    title: 'Мои статьи',
    href: '/articles/my-articles',
    icon: FileText,
    roles: [UserRole.AUTHOR],
  },
  {
    title: 'Подать статью',
    href: '/articles/submit',
    icon: Upload,
    roles: [UserRole.AUTHOR],
  },
  // Reviewer navigation
  {
    title: 'Мои рецензии',
    href: '/reviews/my-reviews',
    icon: CheckSquare,
    roles: [UserRole.REVIEWER],
  },
  {
    title: 'Назначенные статьи',
    href: '/reviews/assigned',
    icon: Eye,
    roles: [UserRole.REVIEWER],
  },
  // Editor navigation
  {
    title: 'Управление статьями',
    href: '/editor/articles',
    icon: BookOpen,
    roles: [UserRole.EDITOR, UserRole.ADMIN],
  },
  {
    title: 'Назначение рецензентов',
    href: '/editor/assign-reviewers',
    icon: UserCheck,
    roles: [UserRole.EDITOR, UserRole.ADMIN],
  },
  {
    title: 'Календарь',
    href: '/editor/calendar',
    icon: Calendar,
    roles: [UserRole.EDITOR, UserRole.ADMIN],
  },
  {
    title: 'Аналитика',
    href: '/editor/analytics',
    icon: BarChart3,
    roles: [UserRole.EDITOR, UserRole.ADMIN],
  },
  // Admin navigation
  {
    title: 'Пользователи',
    href: '/admin/users',
    icon: Users,
    roles: [UserRole.ADMIN],
  },
  {
    title: 'Архив',
    href: '/admin/archive',
    icon: Archive,
    roles: [UserRole.ADMIN],
  },
  // Common navigation
  {
    title: 'Сообщения',
    href: '/messages',
    icon: MessageSquare,
    roles: [UserRole.AUTHOR, UserRole.REVIEWER, UserRole.EDITOR, UserRole.ADMIN],
  },
  {
    title: 'Настройки',
    href: '/settings',
    icon: Settings,
    roles: [UserRole.AUTHOR, UserRole.REVIEWER, UserRole.EDITOR, UserRole.ADMIN],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) {
    return null;
  }

  const filteredNavigation = navigationItems.filter(item => 
    item.roles.includes(user.role)
  );

  return (
    <div className={cn("flex h-full w-64 flex-col border-r bg-background", className)}>
      <div className="p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-tight">
            Навигация
          </h2>
          <p className="text-sm text-muted-foreground">
            {user.firstName} {user.lastName}
          </p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-4">
        <div className="space-y-2">
          {filteredNavigation.map((item) => {
            const isActive = pathname === item.href || 
                           (item.href !== '/dashboard' && pathname.startsWith(item.href));
            
            return (
              <Button
                key={item.href}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive && "bg-secondary"
                )}
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Link>
              </Button>
            );
          })}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          <span>Онлайн</span>
        </div>
      </div>
    </div>
  );
};