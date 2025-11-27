'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ReviewDecision, ReviewCriteria, ReviewCriteriaScore } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  Upload, 
  FileText, 
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';
import { toast } from 'sonner';

interface ReviewFormProps {
  articleId: string;
  reviewId: string;
  articleTitle: string;
  isExistingReview?: boolean;
  existingReview?: {
    decision?: ReviewDecision;
    overallScore?: number;
    criteriaScores: ReviewCriteriaScore[];
    confidentialComments: string;
    authorComments: string;
  };
}

const criteriaLabels: Record<ReviewCriteria, string> = {
  [ReviewCriteria.ORIGINALITY]: 'Оригинальность',
  [ReviewCriteria.METHODOLOGY]: 'Методология',
  [ReviewCriteria.RESULTS]: 'Результаты',
  [ReviewCriteria.DISCUSSION]: 'Обсуждение',
  [ReviewCriteria.REFERENCES]: 'Литература',
  [ReviewCriteria.PRESENTATION]: 'Презентация',
  [ReviewCriteria.SIGNIFICANCE]: 'Значимость'
};

const decisionLabels: Record<ReviewDecision, string> = {
  [ReviewDecision.ACCEPT]: 'Принять',
  [ReviewDecision.MINOR_REVISION]: 'Мелкие правки',
  [ReviewDecision.MAJOR_REVISION]: 'Крупные правки',
  [ReviewDecision.REJECT]: 'Отклонить'
};

const decisionColors: Record<ReviewDecision, 'success' | 'default' | 'destructive'> = {
  [ReviewDecision.ACCEPT]: 'success',
  [ReviewDecision.MINOR_REVISION]: 'default',
  [ReviewDecision.MAJOR_REVISION]: 'default',
  [ReviewDecision.REJECT]: 'destructive'
};

export const ReviewForm: React.FC<ReviewFormProps> = ({
  articleId,
  reviewId,
  articleTitle,
  isExistingReview = false,
  existingReview
}) => {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    decision: existingReview?.decision || '' as ReviewDecision | '',
    overallScore: existingReview?.overallScore || 0,
    confidentialComments: existingReview?.confidentialComments || '',
    authorComments: existingReview?.authorComments || '',
  });

  const [criteriaScores, setCriteriaScores] = useState<ReviewCriteriaScore[]>(
    existingReview?.criteriaScores || Object.values(ReviewCriteria).map(criteria => ({
      criteria,
      score: 0,
      comment: ''
    }))
  );

  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateCriteriaScore = (criteria: ReviewCriteria, field: 'score' | 'comment', value: number | string) => {
    setCriteriaScores(prev => prev.map(item => 
      item.criteria === criteria 
        ? { ...item, [field]: value }
        : item
    ));
  };

  const calculateOverallScore = () => {
    const scores = criteriaScores.filter(item => item.score > 0);
    if (scores.length === 0) return 0;
    
    const total = scores.reduce((sum, item) => sum + item.score, 0);
    return Math.round(total / scores.length);
  };

  React.useEffect(() => {
    const overall = calculateOverallScore();
    setFormData(prev => ({ ...prev, overallScore: overall }));
  }, [criteriaScores]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachments(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.decision) {
      toast.error('Пожалуйста, выберите решение по статье');
      return;
    }

    if (!formData.authorComments.trim()) {
      toast.error('Пожалуйста, оставьте комментарии для автора');
      return;
    }

    const incompleteCriteria = criteriaScores.some(item => item.score === 0);
    if (incompleteCriteria) {
      toast.error('Пожалуйста, оцените все критерии');
      return;
    }

    setIsSubmitting(true);

    try {
      // Mock API call - replace with actual submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Рецензия успешно отправлена!');
      router.push('/reviews/my-reviews');
    } catch (error) {
      toast.error('Ошибка при отправке рецензии. Попробуйте еще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 4) return 'text-green-600';
    if (score >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    switch (score) {
      case 5: return 'Отлично';
      case 4: return 'Хорошо';
      case 3: return 'Удовлетворительно';
      case 2: return 'Плохо';
      case 1: return 'Очень плохо';
      default: return 'Не оценено';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {isExistingReview ? 'Просмотр рецензии' : 'Рецензирование статьи'}
        </h1>
        <p className="text-muted-foreground mt-2">{articleTitle}</p>
        <div className="flex items-center space-x-2 mt-2">
          <Badge variant="outline">ID статьи: {articleId}</Badge>
          <Badge variant="outline">ID рецензии: {reviewId}</Badge>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Overall Decision */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="mr-2 h-5 w-5" />
              Итоговое решение
            </CardTitle>
            <CardDescription>
              Ваше окончательное решение по статье
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Решение *</Label>
              <Select 
                value={formData.decision}
                onValueChange={(value) => setFormData(prev => ({ ...prev, decision: value as ReviewDecision }))}
                disabled={isExistingReview}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите решение" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(decisionLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      <div className="flex items-center space-x-2">
                        <span>{label}</span>
                        <Badge variant={decisionColors[value as ReviewDecision]} className="text-xs">
                          {value === ReviewDecision.ACCEPT && 'Рекомендуется'}
                          {value === ReviewDecision.MINOR_REVISION && 'С условием'}
                          {value === ReviewDecision.MAJOR_REVISION && 'С доработкой'}
                          {value === ReviewDecision.REJECT && 'Не рекомендуется'}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formData.overallScore > 0 && (
              <div className="flex items-center space-x-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center space-x-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  <span className="font-medium">Общая оценка:</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-2xl font-bold ${getScoreColor(formData.overallScore)}`}>
                    {formData.overallScore}/5
                  </span>
                  <span className={`text-sm ${getScoreColor(formData.overallScore)}`}>
                    {getScoreLabel(formData.overallScore)}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Criteria Evaluation */}
        <Card>
          <CardHeader>
            <CardTitle>Оценка по критериям</CardTitle>
            <CardDescription>
              Оцените статью по каждому из критериев от 1 до 5 баллов
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {Object.values(ReviewCriteria).map((criteria, index) => {
              const criteriaScore = criteriaScores.find(item => item.criteria === criteria)!;
              
              return (
                <div key={criteria}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-base font-medium">
                        {criteriaLabels[criteria]}
                      </Label>
                      <div className="flex items-center space-x-2">
                        {[1, 2, 3, 4, 5].map(score => (
                          <button
                            key={score}
                            type="button"
                            disabled={isExistingReview}
                            onClick={() => updateCriteriaScore(criteria, 'score', score)}
                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-medium transition-colors
                              ${criteriaScore.score >= score 
                                ? 'border-yellow-400 bg-yellow-400 text-white' 
                                : 'border-gray-300 hover:border-yellow-300'
                              }
                              ${isExistingReview ? 'cursor-not-allowed' : 'cursor-pointer'}
                            `}
                          >
                            {score}
                          </button>
                        ))}
                        <span className="ml-2 text-sm text-muted-foreground">
                          {criteriaScore.score > 0 && getScoreLabel(criteriaScore.score)}
                        </span>
                      </div>
                    </div>
                    
                    <Textarea
                      placeholder={`Комментарии по критерию "${criteriaLabels[criteria].toLowerCase()}" (необязательно)`}
                      value={criteriaScore.comment || ''}
                      onChange={(e) => updateCriteriaScore(criteria, 'comment', e.target.value)}
                      rows={2}
                      disabled={isExistingReview}
                    />
                  </div>
                  
                  {index < Object.values(ReviewCriteria).length - 1 && (
                    <Separator className="mt-6" />
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Comments */}
        <Card>
          <CardHeader>
            <CardTitle>Комментарии</CardTitle>
            <CardDescription>
              Подробные отзывы и рекомендации
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="authorComments">Комментарии для автора *</Label>
              <Textarea
                id="authorComments"
                placeholder="Конструктивные комментарии и рекомендации для автора..."
                value={formData.authorComments}
                onChange={(e) => setFormData(prev => ({ ...prev, authorComments: e.target.value }))}
                rows={6}
                required
                disabled={isExistingReview}
              />
              <p className="text-xs text-muted-foreground">
                Эти комментарии будут переданы автору статьи
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confidentialComments">Конфиденциальные комментарии для редактора</Label>
              <Textarea
                id="confidentialComments"
                placeholder="Дополнительные замечания только для редактора..."
                value={formData.confidentialComments}
                onChange={(e) => setFormData(prev => ({ ...prev, confidentialComments: e.target.value }))}
                rows={4}
                disabled={isExistingReview}
              />
              <p className="text-xs text-muted-foreground">
                Эти комментарии увидит только редактор журнала
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Attachments */}
        {!isExistingReview && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="mr-2 h-5 w-5" />
                Дополнительные файлы
              </CardTitle>
              <CardDescription>
                Загрузите дополнительные материалы (необязательно)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="attachments">
                  Аннотированные версии статьи, дополнительные комментарии
                </Label>
                <input
                  id="attachments"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.txt"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>

              {attachments.length > 0 && (
                <div className="space-y-2">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-lg">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{file.name}</span>
                        <span className="text-xs text-muted-foreground">
                          ({Math.round(file.size / 1024)} KB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Guidelines */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-800">
              <AlertCircle className="mr-2 h-5 w-5" />
              Рекомендации для рецензентов
            </CardTitle>
          </CardHeader>
          <CardContent className="text-blue-700 text-sm space-y-2">
            <ul className="space-y-1 list-disc pl-4">
              <li>Оценивайте статью объективно и конструктивно</li>
              <li>Укажите как сильные, так и слабые стороны работы</li>
              <li>Предоставьте конкретные рекомендации по улучшению</li>
              <li>Соблюдайте конфиденциальность и этические принципы</li>
              <li>Избегайте личных суждений об авторах</li>
            </ul>
          </CardContent>
        </Card>

        {/* Submit */}
        {!isExistingReview && (
          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Отмена
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Отправка рецензии...' : 'Отправить рецензию'}
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};