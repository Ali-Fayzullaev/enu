import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  FileText, 
  Users, 
  TrendingUp, 
  Clock,
  Search,
  Filter,
  Eye,
  BarChart3,
  BookOpen,
  CheckCircle
} from 'lucide-react';
import { mockAPI } from '@/lib/mockAPI-simple';

export default function DashboardOverview() {
  const [statistics, setStatistics] = useState<any>(null);
  const [recentArticles, setRecentArticles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Загружаем данные последовательно, чтобы избежать ошибок с промисами
      const stats = await mockAPI.getStatistics();
      setStatistics(stats);
      
      const articles = await mockAPI.getRecentArticles(10);
      setRecentArticles(articles);
    } catch (error) {
      console.error('Ошибка загрузки данных:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Загружаю данные...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Панель управления EJMCA</h1>
          <p className="text-gray-600">Система управления научными статьями</p>
        </div>
        <Button asChild>
          <Link href="/articles/submit">
            <FileText className="h-4 w-4 mr-2" />
            Подать статью
          </Link>
        </Button>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Всего статей</CardTitle>
              <FileText className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.articles.total}</div>
              <p className="text-xs text-gray-600">
                {statistics.articles.submitted} новых за месяц
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">На рецензировании</CardTitle>
              <Clock className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.articles.underReview}</div>
              <p className="text-xs text-gray-600">
                {statistics.reviews.overdue} просроченных
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Опубликовано</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.articles.published}</div>
              <p className="text-xs text-gray-600">
                {statistics.articles.acceptanceRate}% принятых
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Пользователи</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics.users.total}</div>
              <p className="text-xs text-gray-600">
                {statistics.users.reviewers} рецензентов
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Articles */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Последние статьи
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Все статусы" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все статусы</SelectItem>
                  <SelectItem value="submitted">Подана</SelectItem>
                  <SelectItem value="under_review">На рецензировании</SelectItem>
                  <SelectItem value="published">Опубликована</SelectItem>
                  <SelectItem value="rejected">Отклонена</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentArticles
              .filter(article => 
                (!searchQuery || article.title.toLowerCase().includes(searchQuery.toLowerCase())) &&
                (!statusFilter || statusFilter === 'all' || article.status === statusFilter)
              )
              .map((article) => (
                <div key={article.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-medium hover:text-blue-600 transition-colors">
                        <Link href={`/articles/${article.id}`}>
                          {article.title}
                        </Link>
                      </h3>
                      <Badge className={getStatusColor(article.status)}>
                        {getStatusLabel(article.status)}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {article.authors.length} автор(ов)
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(article.submissionDate).toLocaleDateString('ru')}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {article.type}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-700 line-clamp-2">
                      {article.abstract}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 ml-4">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/articles/${article.id}`}>
                        <Eye className="h-3 w-3 mr-1" />
                        Просмотр
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            
            {recentArticles.length === 0 && (
              <div className="text-center py-8 text-gray-600">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Нет статей для отображения</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-blue-600" />
              Подать новую статью
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Загрузите рукопись и метаданные для начала процесса рецензирования</p>
            <Button className="w-full" asChild>
              <Link href="/articles/submit">Начать подачу</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BarChart3 className="h-5 w-5 text-green-600" />
              Статистика
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Просмотр детальной аналитики по статьям и рецензиям</p>
            <Button variant="outline" className="w-full">
              Открыть статистику
            </Button>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5 text-purple-600" />
              Управление пользователями
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">Назначение ролей, управление рецензентами и редакторами</p>
            <Button variant="outline" className="w-full">
              Управление
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}