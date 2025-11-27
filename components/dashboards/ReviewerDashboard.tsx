'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { UserRole, ReviewerDashboardData } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  Star,
  Calendar,
  TrendingUp,
  Eye,
  FileText
} from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { ru } from 'date-fns/locale';

// Mock data - replace with actual API calls
const mockReviewerData: ReviewerDashboardData = {
  assignedReviews: [
    {
      id: '1',
      articleId: 'a1',
      reviewerId: '1',
      roundNumber: 1,
      status: 'in_progress',
      overallScore: 4,
      criteriaScores: [],
      confidentialComments: '',
      authorComments: '',
      assignedDate: new Date('2024-11-01'),
      dueDate: new Date('2024-12-01'),
      timeExtensions: 0
    },
    {
      id: '2',
      articleId: 'a2',
      reviewerId: '1',
      roundNumber: 1,
      status: 'pending',
      criteriaScores: [],
      confidentialComments: '',
      authorComments: '',
      assignedDate: new Date('2024-11-15'),
      dueDate: new Date('2024-11-29'),
      timeExtensions: 0
    }
  ],
  completedReviews: [
    {
      id: '3',
      articleId: 'a3',
      reviewerId: '1',
      roundNumber: 1,
      status: 'completed',
      decision: 'minor_revision',
      overallScore: 3,
      criteriaScores: [],
      confidentialComments: 'Статья хорошо написана, но требует небольших доработок',
      authorComments: 'Рекомендую внести изменения в методологию',
      assignedDate: new Date('2024-10-01'),
      dueDate: new Date('2024-10-31'),
      submittedDate: new Date('2024-10-28'),
      timeExtensions: 0
    }
  ],
  stats: {
    totalReviews: 15,
    pendingReviews: 2,
    averageReviewTime: 18,
    onTimeCompletionRate: 85
  }
};

const getReviewStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'secondary';
    case 'in_progress':
      return 'default';
    case 'completed':
      return 'success';
    case 'overdue':
      return 'destructive';
    default:
      return 'secondary';
  }
};

const getReviewStatusDisplayName = (status: string) => {
  switch (status) {
    case 'pending':
      return 'Ожидает';
    case 'in_progress':
      return 'В работе';
    case 'completed':
      return 'Завершена';
    case 'overdue':
      return 'Просрочена';
    default:
      return status;
  }
};

const getDecisionDisplayName = (decision?: string) => {
  switch (decision) {
    case 'accept':
      return 'Принять';
    case 'minor_revision':
      return 'Мелкие правки';
    case 'major_revision':
      return 'Крупные правки';
    case 'reject':
      return 'Отклонить';
    default:
      return '';
  }
};

const isOverdue = (dueDate: Date) => {
  return differenceInDays(new Date(), dueDate) > 0;
};

export const ReviewerDashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user || user.role !== UserRole.REVIEWER) {
    return null;
  }

  const data = mockReviewerData;
  const overdueReviews = data.assignedReviews.filter(review => 
    isOverdue(review.dueDate) && review.status !== 'completed'
  );

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Панель рецензента
        </h1>
        <p className="text-muted-foreground">
          Управляйте назначенными рецензиями и отслеживайте прогресс
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Всего рецензий
            </CardTitle>
            <CheckSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.totalReviews}</div>
            <p className="text-xs text-muted-foreground">
              За все время
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              В работе
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.pendingReviews}</div>
            <p className="text-xs text-muted-foreground">
              Ожидают выполнения
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Среднее время
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.averageReviewTime}</div>
            <p className="text-xs text-muted-foreground">
              дней на рецензию
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Пунктуальность
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.stats.onTimeCompletionRate}%</div>
            <p className="text-xs text-muted-foreground">
              в срок
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue alerts */}
      {overdueReviews.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800 flex items-center">
              <AlertCircle className="mr-2 h-5 w-5" />
              Просроченные рецензии
            </CardTitle>
            <CardDescription>
              У вас есть {overdueReviews.length} просроченных рецензий
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueReviews.map((review) => (
                <div key={review.id} className="flex items-center justify-between p-2 bg-white rounded">
                  <div>
                    <span className="font-medium">Статья #{review.articleId}</span>
                    <p className="text-sm text-muted-foreground">
                      Просрочено на {Math.abs(differenceInDays(new Date(), review.dueDate))} дней
                    </p>
                  </div>
                  <Button size="sm" asChild>
                    <Link href={`/reviews/${review.id}`}>
                      Открыть
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assigned reviews */}
      <Card>
        <CardHeader>
          <CardTitle>Назначенные рецензии</CardTitle>
          <CardDescription>
            Статьи ожидающие вашей рецензии
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.assignedReviews.map((review) => (
              <div
                key={review.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">
                    Статья #{review.articleId}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Назначено: {format(review.assignedDate, 'dd MMMM yyyy', { locale: ru })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Срок: {format(review.dueDate, 'dd MMMM yyyy', { locale: ru })}
                    {isOverdue(review.dueDate) && (
                      <span className="text-red-600 ml-2">(просрочено)</span>
                    )}
                  </p>
                  <div className="flex items-center space-x-2">
                    <Badge variant={getReviewStatusColor(review.status)}>
                      {getReviewStatusDisplayName(review.status)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Раунд {review.roundNumber}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/articles/${review.articleId}`}>
                      <Eye className="h-4 w-4 mr-2" />
                      Просмотр
                    </Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href={`/reviews/${review.id}`}>
                      <CheckSquare className="h-4 w-4 mr-2" />
                      Рецензировать
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent completed reviews */}
      <Card>
        <CardHeader>
          <CardTitle>Последние завершенные рецензии</CardTitle>
          <CardDescription>
            Ваши недавно выполненные рецензии
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.completedReviews.slice(0, 5).map((review) => (
              <div
                key={review.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="space-y-1">
                  <h4 className="font-medium leading-none">
                    Статья #{review.articleId}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Завершено: {review.submittedDate ? format(review.submittedDate, 'dd MMMM yyyy', { locale: ru }) : ''}
                  </p>
                  <div className="flex items-center space-x-2">
                    <Badge variant="success">
                      {getReviewStatusDisplayName(review.status)}
                    </Badge>
                    {review.decision && (
                      <Badge variant="outline">
                        {getDecisionDisplayName(review.decision)}
                      </Badge>
                    )}
                    {review.overallScore && (
                      <div className="flex items-center">
                        <Star className="h-3 w-3 text-yellow-500 mr-1" />
                        <span className="text-xs">{review.overallScore}/5</span>
                      </div>
                    )}
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/reviews/${review.id}`}>
                    <FileText className="h-4 w-4 mr-2" />
                    Детали
                  </Link>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};