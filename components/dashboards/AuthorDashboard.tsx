'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { UserRole, AuthorDashboardData } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Upload, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye,
  Plus,
  TrendingUp
} from 'lucide-react';

// Mock data - replace with actual API calls
const mockAuthorData: AuthorDashboardData = {
  articles: [
    {
      id: '1',
      title: 'Медицинская антропология в современной России: теоретические подходы',
      abstract: 'Исследование современных подходов к медицинской антропологии...',
      keywords: ['медицинская антропология', 'теория', 'Россия'],
      type: 'research',
      status: 'under_review',
      authors: [],
      correspondingAuthor: {
        id: '1',
        firstName: 'Иван',
        lastName: 'Петров',
        email: 'petrov@example.com',
        affiliation: 'МГУ',
        isCorresponding: true,
        order: 1
      },
      submittedBy: '1',
      submissionDate: new Date('2024-11-01'),
      lastModified: new Date('2024-11-15'),
      reviewRounds: []
    },
    {
      id: '2',
      title: 'Культурные аспекты восприятия болезни в традиционных сообществах',
      abstract: 'Анализ культурных факторов влияющих на восприятие...',
      keywords: ['культура', 'болезнь', 'традиции'],
      type: 'research',
      status: 'revision_required',
      authors: [],
      correspondingAuthor: {
        id: '1',
        firstName: 'Иван',
        lastName: 'Петров',
        email: 'petrov@example.com',
        affiliation: 'МГУ',
        isCorresponding: true,
        order: 1
      },
      submittedBy: '1',
      submissionDate: new Date('2024-10-15'),
      lastModified: new Date('2024-11-20'),
      reviewRounds: []
    }
  ],
  stats: {
    totalSubmissions: 5,
    underReview: 1,
    published: 2,
    rejected: 1
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'draft':
      return 'secondary';
    case 'submitted':
      return 'default';
    case 'under_review':
      return 'default';
    case 'revision_required':
      return 'destructive';
    case 'accepted':
      return 'success';
    case 'rejected':
      return 'destructive';
    case 'published':
      return 'success';
    default:
      return 'secondary';
  }
};

const getStatusDisplayName = (status: string) => {
  switch (status) {
    case 'draft':
      return 'Черновик';
    case 'submitted':
      return 'Подана';
    case 'under_review':
      return 'На рецензии';
    case 'revision_required':
      return 'Требуется доработка';
    case 'accepted':
      return 'Принята';
    case 'rejected':
      return 'Отклонена';
    case 'published':
      return 'Опубликована';
    default:
      return status;
  }
};

export const AuthorDashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user || user.role !== UserRole.AUTHOR) {
    return null;
  }

  const data = mockAuthorData;

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Добро пожаловать, {user.firstName}!
        </h1>
        <p className="text-muted-foreground">
          Управляйте своими научными публикациями и отслеживайте их статус
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Всего статей
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.totalSubmissions}</div>
            <p className="text-xs text-muted-foreground">
              За все время
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              На рецензии
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.underReview}</div>
            <p className="text-xs text-muted-foreground">
              Ожидают решения
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Опубликовано
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.published}</div>
            <p className="text-xs text-muted-foreground">
              Успешных публикаций
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Принято
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round((data.stats.published / data.stats.totalSubmissions) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Коэффициент принятия
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick actions */}
      <Card>
        <CardHeader>
          <CardTitle>Быстрые действия</CardTitle>
          <CardDescription>
            Основные операции для управления статьями
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/articles/submit">
                <Plus className="mr-2 h-4 w-4" />
                Подать новую статью
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/articles/my-articles">
                <FileText className="mr-2 h-4 w-4" />
                Мои статьи
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/profile">
                <Eye className="mr-2 h-4 w-4" />
                Редактировать профиль
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent articles */}
      <Card>
        <CardHeader>
          <CardTitle>Последние статьи</CardTitle>
          <CardDescription>
            Ваши недавние работы и их текущий статус
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.articles.map((article) => (
              <div
                key={article.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">
                    {article.title}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Подано: {article.submissionDate.toLocaleDateString('ru-RU')}
                  </p>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getStatusColor(article.status)}>
                      {getStatusDisplayName(article.status)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {article.type === 'research' ? 'Исследовательская статья' : article.type}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/articles/${article.id}`}>
                      <Eye className="h-4 w-4 mr-2" />
                      Просмотр
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};