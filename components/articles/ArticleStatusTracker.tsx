'use client';

import React from 'react';
import { ArticleStatus, ArticleType } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  FileText, 
  Eye,
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface ArticleStatusTrackerProps {
  article: {
    id: string;
    title: string;
    status: ArticleStatus;
    type: ArticleType;
    submissionDate: Date;
    lastModified: Date;
    reviewDeadline?: Date;
    revisionDeadline?: Date;
    publishedDate?: Date;
  };
}

interface StatusStep {
  status: ArticleStatus;
  title: string;
  description: string;
  icon: React.ElementType;
  variant: 'default' | 'success' | 'destructive' | 'secondary';
}

const statusSteps: StatusStep[] = [
  {
    status: ArticleStatus.SUBMITTED,
    title: 'Подана',
    description: 'Статья получена и проходит первичную проверку',
    icon: FileText,
    variant: 'default'
  },
  {
    status: ArticleStatus.UNDER_REVIEW,
    title: 'На рецензии',
    description: 'Статья передана рецензентам для экспертной оценки',
    icon: Eye,
    variant: 'default'
  },
  {
    status: ArticleStatus.REVISION_REQUIRED,
    title: 'Требуется доработка',
    description: 'Необходимо внести изменения согласно замечаниям рецензентов',
    icon: RotateCcw,
    variant: 'destructive'
  },
  {
    status: ArticleStatus.REVISED,
    title: 'Исправлена',
    description: 'Доработанная версия статьи отправлена на повторную проверку',
    icon: CheckCircle,
    variant: 'default'
  },
  {
    status: ArticleStatus.ACCEPTED,
    title: 'Принята',
    description: 'Статья принята к публикации',
    icon: CheckCircle,
    variant: 'success'
  },
  {
    status: ArticleStatus.PUBLISHED,
    title: 'Опубликована',
    description: 'Статья опубликована в журнале',
    icon: BookOpen,
    variant: 'success'
  }
];

const rejectedStatus: StatusStep = {
  status: ArticleStatus.REJECTED,
  title: 'Отклонена',
  description: 'Статья не соответствует требованиям журнала',
  icon: XCircle,
  variant: 'destructive'
};

export const ArticleStatusTracker: React.FC<ArticleStatusTrackerProps> = ({ article }) => {
  const getStatusColor = (status: ArticleStatus) => {
    switch (status) {
      case ArticleStatus.DRAFT:
        return 'secondary';
      case ArticleStatus.SUBMITTED:
        return 'default';
      case ArticleStatus.UNDER_REVIEW:
        return 'default';
      case ArticleStatus.REVISION_REQUIRED:
        return 'destructive';
      case ArticleStatus.REVISED:
        return 'default';
      case ArticleStatus.ACCEPTED:
        return 'success';
      case ArticleStatus.REJECTED:
        return 'destructive';
      case ArticleStatus.PUBLISHED:
        return 'success';
      case ArticleStatus.WITHDRAWN:
        return 'secondary';
      default:
        return 'secondary';
    }
  };

  const getStatusDisplayName = (status: ArticleStatus) => {
    switch (status) {
      case ArticleStatus.DRAFT:
        return 'Черновик';
      case ArticleStatus.SUBMITTED:
        return 'Подана';
      case ArticleStatus.UNDER_REVIEW:
        return 'На рецензии';
      case ArticleStatus.REVISION_REQUIRED:
        return 'Требуется доработка';
      case ArticleStatus.REVISED:
        return 'Исправлена';
      case ArticleStatus.ACCEPTED:
        return 'Принята';
      case ArticleStatus.REJECTED:
        return 'Отклонена';
      case ArticleStatus.PUBLISHED:
        return 'Опубликована';
      case ArticleStatus.WITHDRAWN:
        return 'Отозвана';
      default:
        return status;
    }
  };

  const getTypeDisplayName = (type: ArticleType) => {
    switch (type) {
      case ArticleType.RESEARCH:
        return 'Исследовательская статья';
      case ArticleType.REVIEW:
        return 'Обзорная статья';
      case ArticleType.CASE_STUDY:
        return 'Клинический случай';
      case ArticleType.SHORT_COMMUNICATION:
        return 'Краткое сообщение';
      case ArticleType.EDITORIAL:
        return 'Редакционная статья';
      default:
        return type;
    }
  };

  const getCurrentStepIndex = () => {
    if (article.status === ArticleStatus.REJECTED) {
      return -1; // Special case for rejection
    }
    
    return statusSteps.findIndex(step => step.status === article.status);
  };

  const currentStepIndex = getCurrentStepIndex();
  const isRejected = article.status === ArticleStatus.REJECTED;

  return (
    <div className="space-y-6">
      {/* Article Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{article.title}</CardTitle>
            <Badge variant={getStatusColor(article.status)}>
              {getStatusDisplayName(article.status)}
            </Badge>
          </div>
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>ID: #{article.id}</span>
            <span>{getTypeDisplayName(article.type)}</span>
            <span>Подано: {format(article.submissionDate, 'dd MMMM yyyy', { locale: ru })}</span>
          </div>
        </CardHeader>
      </Card>

      {/* Status Timeline */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="mr-2 h-5 w-5" />
            Статус рецензирования
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Regular status flow */}
            {!isRejected && statusSteps.map((step, index) => {
              const isActive = index === currentStepIndex;
              const isCompleted = index < currentStepIndex;
              const isPending = index > currentStepIndex;

              return (
                <div 
                  key={step.status}
                  className={`flex items-start space-x-4 pb-4 ${
                    index < statusSteps.length - 1 ? 'border-b border-gray-200' : ''
                  }`}
                >
                  <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                    ${isActive ? 'bg-blue-100 text-blue-600' : ''}
                    ${isCompleted ? 'bg-green-100 text-green-600' : ''}
                    ${isPending ? 'bg-gray-100 text-gray-400' : ''}
                  `}>
                    <step.icon className="h-4 w-4" />
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <h4 className={`font-medium ${
                        isActive ? 'text-blue-600' : ''
                      } ${
                        isCompleted ? 'text-green-600' : ''
                      } ${
                        isPending ? 'text-gray-400' : ''
                      }`}>
                        {step.title}
                      </h4>
                      {isActive && (
                        <Badge variant="outline" className="text-xs">
                          Текущий этап
                        </Badge>
                      )}
                      {isCompleted && (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      )}
                    </div>
                    <p className={`text-sm ${
                      isPending ? 'text-gray-400' : 'text-muted-foreground'
                    }`}>
                      {step.description}
                    </p>

                    {/* Show relevant dates */}
                    {isActive && (
                      <div className="text-xs text-muted-foreground mt-2">
                        {article.status === ArticleStatus.UNDER_REVIEW && article.reviewDeadline && (
                          <span>Ожидаемое завершение: {format(article.reviewDeadline, 'dd MMMM yyyy', { locale: ru })}</span>
                        )}
                        {article.status === ArticleStatus.REVISION_REQUIRED && article.revisionDeadline && (
                          <span>Срок доработки: {format(article.revisionDeadline, 'dd MMMM yyyy', { locale: ru })}</span>
                        )}
                        {article.status === ArticleStatus.PUBLISHED && article.publishedDate && (
                          <span>Дата публикации: {format(article.publishedDate, 'dd MMMM yyyy', { locale: ru })}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Rejection status */}
            {isRejected && (
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center">
                  <rejectedStatus.icon className="h-4 w-4" />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-red-600">
                      {rejectedStatus.title}
                    </h4>
                    <Badge variant="destructive" className="text-xs">
                      Финальный статус
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {rejectedStatus.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Important Dates */}
      <Card>
        <CardHeader>
          <CardTitle>Важные даты</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Дата подачи:</span>
              <span className="ml-2 text-muted-foreground">
                {format(article.submissionDate, 'dd MMMM yyyy, HH:mm', { locale: ru })}
              </span>
            </div>
            <div>
              <span className="font-medium">Последнее обновление:</span>
              <span className="ml-2 text-muted-foreground">
                {format(article.lastModified, 'dd MMMM yyyy, HH:mm', { locale: ru })}
              </span>
            </div>
            {article.reviewDeadline && (
              <div>
                <span className="font-medium">Планируемое завершение рецензирования:</span>
                <span className="ml-2 text-muted-foreground">
                  {format(article.reviewDeadline, 'dd MMMM yyyy', { locale: ru })}
                </span>
              </div>
            )}
            {article.revisionDeadline && (
              <div>
                <span className="font-medium">Срок доработки:</span>
                <span className="ml-2 text-muted-foreground">
                  {format(article.revisionDeadline, 'dd MMMM yyyy', { locale: ru })}
                </span>
              </div>
            )}
            {article.publishedDate && (
              <div>
                <span className="font-medium">Дата публикации:</span>
                <span className="ml-2 text-muted-foreground">
                  {format(article.publishedDate, 'dd MMMM yyyy', { locale: ru })}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status-specific alerts */}
      {article.status === ArticleStatus.REVISION_REQUIRED && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-orange-800">Требуется доработка</h4>
                <p className="text-sm text-orange-700 mt-1">
                  Рецензенты предоставили замечания и рекомендации. 
                  Пожалуйста, внесите необходимые изменения и отправьте исправленную версию.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {article.status === ArticleStatus.ACCEPTED && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-800">Статья принята!</h4>
                <p className="text-sm text-green-700 mt-1">
                  Поздравляем! Ваша статья прошла рецензирование и принята к публикации. 
                  Ожидайте дальнейших инструкций от редакции.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};