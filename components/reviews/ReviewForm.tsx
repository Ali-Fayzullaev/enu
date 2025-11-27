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
import { Progress } from '@/components/ui/progress';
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
  [ReviewCriteria.ORIGINALITY]: 'Оригинальность и новизна',
  [ReviewCriteria.METHODOLOGY]: 'Методология и методы',
  [ReviewCriteria.RESULTS]: 'Результаты и анализ',
  [ReviewCriteria.DISCUSSION]: 'Обсуждение и выводы',
  [ReviewCriteria.REFERENCES]: 'Литература и ссылки',
  [ReviewCriteria.PRESENTATION]: 'Качество изложения',
  [ReviewCriteria.SIGNIFICANCE]: 'Научная значимость'
};

const criteriaDescriptions: Record<ReviewCriteria, string> = {
  [ReviewCriteria.ORIGINALITY]: 'Насколько оригинальна и новаторская данная работа?',
  [ReviewCriteria.METHODOLOGY]: 'Подходящие ли методы выбраны и корректно ли они применены?',
  [ReviewCriteria.RESULTS]: 'Четко ли представлены результаты и их интерпретация?',
  [ReviewCriteria.DISCUSSION]: 'Логичны ли выводы и обсуждение результатов?',
  [ReviewCriteria.REFERENCES]: 'Достаточно ли ссылок на релевантную литературу?',
  [ReviewCriteria.PRESENTATION]: 'Насколько ясно и понятно написана статья?',
  [ReviewCriteria.SIGNIFICANCE]: 'Какова потенциальная польза и влияние этой работы?'
};

const decisionLabels: Record<ReviewDecision, string> = {
  [ReviewDecision.ACCEPT]: 'Принять к публикации',
  [ReviewDecision.MINOR_REVISION]: 'Принять с небольшими правками',
  [ReviewDecision.MAJOR_REVISION]: 'Требуются значительные доработки',
  [ReviewDecision.REJECT]: 'Отклонить статью'
};

const decisionDescriptions: Record<ReviewDecision, string> = {
  [ReviewDecision.ACCEPT]: 'Статья готова к публикации без изменений',
  [ReviewDecision.MINOR_REVISION]: 'Статья хорошая, но требует небольших исправлений',
  [ReviewDecision.MAJOR_REVISION]: 'Статья имеет потенциал, но нужны серьёзные изменения',
  [ReviewDecision.REJECT]: 'Статья не соответствует стандартам журнала'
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

    // Enhanced Validation with detailed feedback
    const errors = [];
    
    if (!formData.decision) {
      errors.push('• Выберите итоговое решение по статье');
    }

    const incompleteCriteria = criteriaScores.filter(item => item.score === 0);
    if (incompleteCriteria.length > 0) {
      errors.push(`• Оцените все критерии (осталось: ${incompleteCriteria.length})`);
    }

    if (!formData.authorComments.trim()) {
      errors.push('• Напишите комментарии для автора');
    } else if (formData.authorComments.trim().length < 50) {
      errors.push('• Комментарии для автора слишком короткие (минимум 50 символов)');
    }

    if (errors.length > 0) {
      toast.error(
        <div className="space-y-1">
          <div className="font-medium">Перед отправкой исправьте:</div>
          {errors.map((error, index) => (
            <div key={index} className="text-sm">{error}</div>
          ))}
        </div>
      );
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
                      <div className="flex flex-col items-start space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">{label}</span>
                          <Badge variant={decisionColors[value as ReviewDecision]} className="text-xs">
                            {value === ReviewDecision.ACCEPT && '✓ Принять'}
                            {value === ReviewDecision.MINOR_REVISION && '⚠ С правками'}
                            {value === ReviewDecision.MAJOR_REVISION && '⚠ Доработать'}
                            {value === ReviewDecision.REJECT && '✗ Отклонить'}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {decisionDescriptions[value as ReviewDecision]}
                        </span>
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
            <CardTitle className="flex items-center justify-between">
              <span>Оценка по критериям</span>
              <div className="text-sm text-muted-foreground">
                Заполнено: {criteriaScores.filter(c => c.score > 0).length} / {criteriaScores.length}
              </div>
            </CardTitle>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Прогресс заполнения</span>
                <span className="font-medium">
                  {Math.round((criteriaScores.filter(c => c.score > 0).length / criteriaScores.length) * 100)}%
                </span>
              </div>
              <Progress 
                value={(criteriaScores.filter(c => c.score > 0).length / criteriaScores.length) * 100} 
                className="h-2"
              />
            </div>
            <CardDescription>
              Оцените статью по каждому критерию от 1 (очень плохо) до 5 (отлично) баллов
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {Object.values(ReviewCriteria).map((criteria, index) => {
              const criteriaScore = criteriaScores.find(item => item.criteria === criteria)!;
              
              return (
                <div key={criteria}>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-base font-medium">
                          {criteriaLabels[criteria]}
                        </Label>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-muted-foreground">
                            {criteriaScore.score > 0 ? `${criteriaScore.score}/5` : 'Не оценено'}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {criteriaDescriptions[criteria]}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <span className="text-sm text-muted-foreground">Оценка:</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map(score => (
                            <button
                              key={score}
                              type="button"
                              disabled={isExistingReview}
                              onClick={() => updateCriteriaScore(criteria, 'score', score)}
                              className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-sm font-bold transition-all duration-200 hover:scale-105
                                ${criteriaScore.score >= score 
                                  ? 'border-blue-500 bg-blue-500 text-white shadow-md' 
                                  : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50'
                                }
                                ${isExistingReview ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
                              `}
                              title={`Поставить оценку ${score} - ${getScoreLabel(score)}`}
                            >
                              {score}
                            </button>
                          ))}
                        </div>
                        <div className="ml-3 flex flex-col">
                          <span className={`text-sm font-medium ${getScoreColor(criteriaScore.score)}`}>
                            {criteriaScore.score > 0 ? getScoreLabel(criteriaScore.score) : 'Выберите оценку'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        Комментарий по критерию (необязательно)
                      </Label>
                      <Textarea
                        placeholder={`Поделитесь своими замечаниями и предложениями по критерию "${criteriaLabels[criteria].toLowerCase()}"...`}
                        value={criteriaScore.comment || ''}
                        onChange={(e) => updateCriteriaScore(criteria, 'comment', e.target.value)}
                        rows={3}
                        disabled={isExistingReview}
                        className="resize-none"
                      />
                    </div>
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
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Детальные комментарии и рекомендации
            </CardTitle>
            <CardDescription>
              Предоставьте конструктивную обратную связь авторам
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="authorComments" className="text-base font-medium">
                  Комментарии для автора *
                </Label>
                <p className="text-sm text-muted-foreground">
                  Напишите конструктивные комментарии, которые помогут автору улучшить статью
                </p>
              </div>
              <Textarea
                id="authorComments"
                placeholder="Например:\n• Сильные стороны работы...\n• Области для улучшения...\n• Конкретные предложения...\n• Вопросы для уточнения..."
                value={formData.authorComments}
                onChange={(e) => setFormData(prev => ({ ...prev, authorComments: e.target.value }))}
                rows={8}
                required
                disabled={isExistingReview}
                className="resize-none"
              />
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-3 w-3" />
                  <span>Эти комментарии будут переданы автору статьи</span>
                </div>
                <span className={formData.authorComments.length < 50 ? 'text-red-500' : 'text-green-600'}>
                  {formData.authorComments.length} / мин. 50 симв.
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="confidentialComments" className="text-base font-medium">
                  Конфиденциальные комментарии для редактора
                </Label>
                <p className="text-sm text-muted-foreground">
                  Поделитесь дополнительными соображениями только с редактором
                </p>
              </div>
              <Textarea
                id="confidentialComments"
                placeholder="Например:\n• Этические соображения...\n• Сравнение с другими работами...\n• Рекомендации по процессу рецензирования...\n• Другие замечания для редактора..."
                value={formData.confidentialComments}
                onChange={(e) => setFormData(prev => ({ ...prev, confidentialComments: e.target.value }))}
                rows={5}
                disabled={isExistingReview}
                className="resize-none"
              />
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <AlertCircle className="h-3 w-3" />
                <span>Эти комментарии увидит только редактор журнала</span>
              </div>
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
          <Card className="bg-gray-50">
            <CardContent className="pt-6">
              <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0 sm:space-x-4">
                <div className="text-center sm:text-left">
                  <p className="text-sm text-muted-foreground">
                    Проверьте все поля перед отправкой. После отправки редактирование будет невозможно.
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => router.back()}
                    disabled={isSubmitting}
                  >
                    Отмена
                  </Button>
                  <Button 
                    type="button" 
                    variant="secondary" 
                    disabled={isSubmitting}
                    onClick={() => {
                      // Save draft functionality
                      toast.success('Черновик сохранён!');
                    }}
                  >
                    Сохранить черновик
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={isSubmitting || !formData.decision || !formData.authorComments.trim() || criteriaScores.some(item => item.score === 0)}
                    className="min-w-32"
                  >
                    {isSubmitting ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Отправка...</span>
                      </div>
                    ) : (
                      'Отправить рецензию'
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </form>
    </div>
  );
};