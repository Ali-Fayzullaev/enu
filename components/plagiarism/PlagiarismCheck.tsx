'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  RefreshCw,
  Download,
  Clock
} from 'lucide-react';
import { Article, PlagiarismReport } from '@/types';
import { plagiarismChecker } from '@/lib/plagiarismChecker';
import { toast } from 'sonner';

interface PlagiarismCheckProps {
  article: Article;
  onStatusUpdate?: (status: string) => void;
}

export default function PlagiarismCheck({ article, onStatusUpdate }: PlagiarismCheckProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [report, setReport] = useState<PlagiarismReport | null>(
    article.plagiarismCheck?.reportUrl ? plagiarismChecker.getReport(article.id) || null : null
  );

  const handleStartCheck = async () => {
    setIsChecking(true);
    toast.info('Начинаю проверку на плагиат...');

    try {
      const newReport = await plagiarismChecker.checkPlagiarism(article.id, article.title);
      setReport(newReport);
      onStatusUpdate?.('plagiarism_checked');
      
      if (newReport.status === 'clean') {
        toast.success('Проверка завершена. Плагиат не обнаружен.');
      } else if (newReport.status === 'suspicious') {
        toast.warning('Обнаружены подозрительные совпадения.');
      } else {
        toast.error('Обнаружен высокий уровень плагиата.');
      }
    } catch (error) {
      toast.error('Ошибка при проверке на плагиат');
    } finally {
      setIsChecking(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'clean':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'suspicious':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'problematic':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'clean':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'suspicious':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'problematic':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage < 10) return 'bg-green-500';
    if (percentage < 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Проверка на плагиат
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!report && !isChecking && (
          <div className="text-center py-6">
            <FileText className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 mb-4">
              Статья не проверена на плагиат
            </p>
            <Button onClick={handleStartCheck}>
              Запустить проверку
            </Button>
          </div>
        )}

        {isChecking && (
          <div className="text-center py-6">
            <div className="flex items-center justify-center mb-4">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-500" />
            </div>
            <p className="text-gray-600 mb-2">Проверяю статью на плагиат...</p>
            <p className="text-sm text-gray-500">Это может занять несколько минут</p>
            <Progress value={undefined} className="mt-4" />
          </div>
        )}

        {report && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getStatusIcon(report.status)}
                <span className="font-medium">Результат проверки</span>
              </div>
              <Badge className={getStatusColor(report.status)}>
                {report.status === 'clean' && 'Чистая'}
                {report.status === 'suspicious' && 'Подозрительная'}
                {report.status === 'problematic' && 'Проблематичная'}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Процент совпадений</span>
                <span className="font-medium">{report.percentage}%</span>
              </div>
              <div className="relative">
                <Progress 
                  value={report.percentage} 
                  className="h-3"
                />
                <div 
                  className={`absolute top-0 left-0 h-3 rounded-full transition-all ${getProgressColor(report.percentage)}`}
                  style={{ width: `${report.percentage}%` }}
                />
              </div>
            </div>

            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {plagiarismChecker.constructor.getRecommendation(report.percentage)}
              </AlertDescription>
            </Alert>

            <div className="text-xs text-gray-500">
              Проверено: {new Date(report.checkedAt).toLocaleString('ru')}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(report.reportUrl, '_blank')}
              >
                <Download className="h-4 w-4 mr-2" />
                Скачать отчет
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleStartCheck}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Повторить проверку
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}