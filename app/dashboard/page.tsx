'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AuthorDashboard } from '@/components/dashboards/AuthorDashboard';
import { ReviewerDashboard } from '@/components/dashboards/ReviewerDashboard';
// import { EditorDashboard } from '@/components/dashboards/EditorDashboard';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Доступ запрещен
          </h1>
          <p className="text-gray-600">
            Пожалуйста, войдите в систему для продолжения.
          </p>
        </div>
      </div>
    );
  }

  const renderDashboard = () => {
    switch (user.role) {
      case UserRole.AUTHOR:
        return <AuthorDashboard />;
      case UserRole.REVIEWER:
        return <ReviewerDashboard />;
      case UserRole.EDITOR:
      case UserRole.ADMIN:
        // return <EditorDashboard />;
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Панель редактора
            </h2>
            <p className="text-gray-600">
              Панель управления для редактора находится в разработке.
            </p>
          </div>
        );
      default:
        return (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Неизвестная роль
            </h2>
            <p className="text-gray-600">
              Обратитесь к администратору для настройки прав доступа.
            </p>
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      {renderDashboard()}
    </DashboardLayout>
  );
}