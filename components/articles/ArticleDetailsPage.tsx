// components/articles/ArticleDetailsPage.tsx
"use client";

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  FileText, 
  Users, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  Download,
  Eye,
  Edit
} from 'lucide-react';
import { Article, Review, User } from '@/types';
import { mockAPI } from '@/lib/mockAPI-simple';
import PlagiarismCheck from '@/components/plagiarism/PlagiarismCheck';
import CitationPanel from '@/components/citations/CitationPanel';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface ArticleDetailsPageProps {
  articleId: string;
}

export default function ArticleDetailsPage({ articleId }: ArticleDetailsPageProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [assignedEditor, setAssignedEditor] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      loadArticleData();
    }
  }, [articleId, isAuthenticated, isLoading]);

  const loadArticleData = async () => {
    try {
      setLoading(true);
      
      // Загружаем данные последовательно
      const articleData = await mockAPI.getArticleById(articleId);
      setArticle(articleData);
      
      if (articleData) {
        const reviewsData = await mockAPI.getReviewsByArticle(articleId);
        setReviews(reviewsData);

        if (articleData.assignedEditor) {
          const editor = await mockAPI.getUserById(articleData.assignedEditor);
          setAssignedEditor(editor);
        }
      }
    } catch (error) {
      toast.error('Ошибка загрузки данных статьи');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string, note?: string) => {
    if (!article) return;

    try {
      const updatedArticle = await mockAPI.updateArticleStatus(article.id, newStatus, note);
      if (updatedArticle) {
        setArticle(updatedArticle);
        toast.success(`Статус изменен на: ${newStatus}`);
      }
    } catch (error) {
      toast.error('Ошибка обновления статуса');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'draft': 'bg-gray-100 text-gray-800',
      'submitted': 'bg-blue-100 text-blue-800',
      'checking_plagiarism': 'bg-yellow-100 text-yellow-800',
      'editor_assigned': 'bg-purple-100 text-purple-800',
      'under_review': 'bg-orange-100 text-orange-800',
      'reviews_completed': 'bg-indigo-100 text-indigo-800',
      'revision_required': 'bg-red-100 text-red-800',
      'revised_version_submitted': 'bg-cyan-100 text-cyan-800',
      'accepted': 'bg-green-100 text-green-800',
      'layout_proofreading': 'bg-teal-100 text-teal-800',
      'published': 'bg-emerald-100 text-emerald-800',
      'rejected': 'bg-red-100 text-red-800',
      'withdrawn': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      'draft': 'Черновик',
      'submitted': 'Подана',
      'checking_plagiarism': 'Проверка плагиата',
      'editor_assigned': 'Назначен редактор',
      'under_review': 'На рецензировании',
      'reviews_completed': 'Рецензии готовы',
      'revision_required': 'Требуется доработка',
      'revised_version_submitted': 'Подана доработанная версия',
      'accepted': 'Принята к публикации',
      'layout_proofreading': 'Верстка и корректура',
      'published': 'Опубликована',
      'rejected': 'Отклонена',
      'withdrawn': 'Отозвана'
    };
    return labels[status] || status;
  };

  // Проверка авторизации
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Проверяю авторизацию...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Доступ запрещен
          </h1>
          <p className="text-gray-600 mb-6">
            Пожалуйста, войдите в систему для продолжения.
          </p>
          <Button asChild>
            <a href="/auth/login">Войти</a>
          </Button>
        </div>
      </div>
    );
  }

  if (loading || !article) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Загружаю данные статьи...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{article.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>ID: {article.id}</span>
              <span>•</span>
              <span>Подана: {new Date(article.submissionDate).toLocaleDateString('ru')}</span>
              <span>•</span>
              <span>Обновлена: {new Date(article.lastModified).toLocaleDateString('ru')}</span>
            </div>
          </div>
          <Badge className={getStatusColor(article.status)}>
            {getStatusLabel(article.status)}
          </Badge>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{article.authors.length} автор(ов)</span>
          </div>
          <div className="flex items-center gap-1">
            <FileText className="h-4 w-4" />
            <span>{article.type}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{article.category}</span>
          </div>
        </div>

        <p className="text-gray-700 leading-relaxed">{article.abstract}</p>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="details">Детали</TabsTrigger>
          <TabsTrigger value="reviews">Рецензии ({reviews.length})</TabsTrigger>
          <TabsTrigger value="plagiarism">Плагиат</TabsTrigger>
          <TabsTrigger value="timeline">История</TabsTrigger>
          <TabsTrigger value="citation">Цитирование</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Authors */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Авторы
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {article.authors.map((author, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">
                          {author.firstName} {author.lastName}
                          {author.isCorresponding && <Badge className="ml-2" variant="outline">Отв. автор</Badge>}
                        </p>
                        <p className="text-sm text-gray-600">{author.email}</p>
                        <p className="text-sm text-gray-600">{author.affiliation}</p>
                        {author.orcid && (
                          <p className="text-sm text-gray-600">ORCID: {author.orcid}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Metadata */}
            <Card>
              <CardHeader>
                <CardTitle>Метаданные</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Ключевые слова</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {article.keywords.map((keyword, index) => (
                      <Badge key={index} variant="secondary">{keyword}</Badge>
                    ))}
                  </div>
                </div>
                
                <Separator />
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">Тип статьи:</span>
                    <span className="text-sm">{article.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">Рубрика:</span>
                    <span className="text-sm">{article.category}</span>
                  </div>
                  {assignedEditor && (
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">Редактор:</span>
                      <span className="text-sm">{assignedEditor.firstName} {assignedEditor.lastName}</span>
                    </div>
                  )}
                  {article.doi && (
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-gray-600">DOI:</span>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">{article.doi}</code>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Files */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Файлы
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {article.files?.manuscriptForReview && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Рукопись (анонимная)</span>
                    </div>
                    <Button size="sm" variant="outline">
                      <Download className="h-3 w-3 mr-1" />
                      Скачать
                    </Button>
                  </div>
                )}
                
                {article.files?.manuscriptWithAuthorInfo && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Рукопись (с авторами)</span>
                    </div>
                    <Button size="sm" variant="outline">
                      <Download className="h-3 w-3 mr-1" />
                      Скачать
                    </Button>
                  </div>
                )}
                
                {article.files?.coverLetter && (
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium">Сопроводительное письмо</span>
                    </div>
                    <Button size="sm" variant="outline">
                      <Download className="h-3 w-3 mr-1" />
                      Скачать
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews">
          <Card>
            <CardHeader>
              <CardTitle>Рецензии</CardTitle>
            </CardHeader>
            <CardContent>
              {reviews.length === 0 ? (
                <div className="text-center py-8 text-gray-600">
                  Рецензии еще не назначены
                </div>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">Рецензия #{review.roundNumber}</span>
                          <Badge variant={review.status === 'completed' ? 'default' : 'secondary'}>
                            {review.status === 'completed' ? 'Завершена' : 'В работе'}
                          </Badge>
                        </div>
                        <span className="text-sm text-gray-600">
                          Срок: {new Date(review.dueDate).toLocaleDateString('ru')}
                        </span>
                      </div>
                      
                      {review.status === 'completed' && review.decision && (
                        <div className="mt-3 p-3 bg-gray-50 rounded">
                          <div className="flex items-center gap-2 mb-2">
                            {review.decision === 'accept' && <CheckCircle2 className="h-4 w-4 text-green-600" />}
                            {review.decision === 'reject' && <AlertTriangle className="h-4 w-4 text-red-600" />}
                            <span className="font-medium">
                              Решение: {review.decision === 'accept' ? 'Принять' : review.decision === 'reject' ? 'Отклонить' : 'Доработка'}
                            </span>
                          </div>
                          {review.authorComments && (
                            <p className="text-sm text-gray-700">{review.authorComments}</p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="plagiarism">
          <PlagiarismCheck article={article} onStatusUpdate={handleStatusUpdate} />
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>История изменений</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {article.timeline && article.timeline.map((event, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 shrink-0"></div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium">{getStatusLabel(event.status)}</span>
                        <span className="text-sm text-gray-600">
                          {new Date(event.timestamp).toLocaleString('ru')}
                        </span>
                      </div>
                      {event.note && (
                        <p className="text-sm text-gray-700">{event.note}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="citation">
          <CitationPanel article={article} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
