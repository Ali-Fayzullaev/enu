'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ArticleType, ArticleAuthor } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Upload, 
  X, 
  Plus, 
  FileText, 
  User,
  Mail,
  Building,
  Hash
} from 'lucide-react';
import { toast } from 'sonner';

export const ArticleSubmissionForm: React.FC = () => {
  const { user } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    keywords: [] as string[],
    type: '' as ArticleType | '',
    coverLetter: '',
    newKeyword: '',
  });

  const [authors, setAuthors] = useState<Omit<ArticleAuthor, 'id'>[]>([
    {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      affiliation: user?.affiliation || '',
      orcid: '',
      isCorresponding: true,
      order: 1,
    }
  ]);

  const [manuscriptFile, setManuscriptFile] = useState<File | null>(null);
  const [supplementaryFiles, setSupplementaryFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addKeyword = () => {
    if (formData.newKeyword.trim() && !formData.keywords.includes(formData.newKeyword.trim())) {
      setFormData(prev => ({
        ...prev,
        keywords: [...prev.keywords, prev.newKeyword.trim()],
        newKeyword: ''
      }));
    }
  };

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({
      ...prev,
      keywords: prev.keywords.filter(k => k !== keyword)
    }));
  };

  const addAuthor = () => {
    const newAuthor: Omit<ArticleAuthor, 'id'> = {
      firstName: '',
      lastName: '',
      email: '',
      affiliation: '',
      orcid: '',
      isCorresponding: false,
      order: authors.length + 1,
    };
    setAuthors([...authors, newAuthor]);
  };

  const updateAuthor = (index: number, field: string, value: string | boolean) => {
    const updatedAuthors = authors.map((author, i) => {
      if (i === index) {
        if (field === 'isCorresponding' && value === true) {
          // Only one corresponding author allowed
          return { ...author, [field]: value };
        }
        return { ...author, [field]: value };
      }
      // If making another author corresponding, remove it from others
      if (field === 'isCorresponding' && value === true) {
        return { ...author, isCorresponding: false };
      }
      return author;
    });
    setAuthors(updatedAuthors);
  };

  const removeAuthor = (index: number) => {
    if (authors.length > 1) {
      const updatedAuthors = authors.filter((_, i) => i !== index)
        .map((author, i) => ({ ...author, order: i + 1 }));
      setAuthors(updatedAuthors);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'manuscript' | 'supplementary') => {
    const files = e.target.files;
    if (files) {
      if (type === 'manuscript') {
        setManuscriptFile(files[0]);
      } else {
        setSupplementaryFiles(prev => [...prev, ...Array.from(files)]);
      }
    }
  };

  const removeSupplementaryFile = (index: number) => {
    setSupplementaryFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      toast.error('Пожалуйста, введите название статьи');
      return;
    }
    
    if (!formData.abstract.trim()) {
      toast.error('Пожалуйста, введите аннотацию');
      return;
    }

    if (formData.keywords.length === 0) {
      toast.error('Пожалуйста, добавьте ключевые слова');
      return;
    }

    if (!formData.type) {
      toast.error('Пожалуйста, выберите тип статьи');
      return;
    }

    if (!manuscriptFile) {
      toast.error('Пожалуйста, загрузите файл рукописи');
      return;
    }

    // Validate authors
    const hasCorresponding = authors.some(a => a.isCorresponding);
    if (!hasCorresponding) {
      toast.error('Необходимо указать ответственного автора');
      return;
    }

    const invalidAuthors = authors.some(a => !a.firstName.trim() || !a.lastName.trim() || !a.email.trim());
    if (invalidAuthors) {
      toast.error('Пожалуйста, заполните все обязательные поля авторов');
      return;
    }

    setIsSubmitting(true);

    try {
      // Mock API call - replace with actual submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Статья успешно подана!');
      router.push('/articles/my-articles');
    } catch (error) {
      toast.error('Ошибка при подаче статьи. Попробуйте еще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getArticleTypeDisplayName = (type: ArticleType) => {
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Подача статьи</h1>
        <p className="text-muted-foreground">
          Заполните форму для подачи новой статьи в журнал EJMCA
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Основная информация
            </CardTitle>
            <CardDescription>
              Основные данные о статье
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Название статьи *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                placeholder="Введите название статьи"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Тип статьи *</Label>
              <Select onValueChange={(value) => handleInputChange('type', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите тип статьи" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ArticleType).map(type => (
                    <SelectItem key={type} value={type}>
                      {getArticleTypeDisplayName(type)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="abstract">Аннотация *</Label>
              <Textarea
                id="abstract"
                value={formData.abstract}
                onChange={(e) => handleInputChange('abstract', e.target.value)}
                placeholder="Введите аннотацию (200-300 слов)"
                rows={6}
                required
              />
              <p className="text-xs text-muted-foreground">
                Аннотация должна содержать цель, методы, результаты и выводы исследования
              </p>
            </div>

            <div className="space-y-2">
              <Label>Ключевые слова *</Label>
              <div className="flex space-x-2">
                <Input
                  value={formData.newKeyword}
                  onChange={(e) => handleInputChange('newKeyword', e.target.value)}
                  placeholder="Добавить ключевое слово"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addKeyword();
                    }
                  }}
                />
                <Button type="button" onClick={addKeyword} variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.keywords.map((keyword, index) => (
                  <Badge key={index} variant="secondary" className="px-2 py-1">
                    {keyword}
                    <button
                      type="button"
                      onClick={() => removeKeyword(keyword)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                Добавьте 3-7 ключевых слов, характеризующих тематику статьи
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Authors */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="mr-2 h-5 w-5" />
              Авторы
            </CardTitle>
            <CardDescription>
              Информация об авторах статьи
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {authors.map((author, index) => (
              <div key={index} className="p-4 border rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Автор {index + 1}</h4>
                  {authors.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeAuthor(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Имя *</Label>
                    <Input
                      value={author.firstName}
                      onChange={(e) => updateAuthor(index, 'firstName', e.target.value)}
                      placeholder="Имя"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Фамилия *</Label>
                    <Input
                      value={author.lastName}
                      onChange={(e) => updateAuthor(index, 'lastName', e.target.value)}
                      placeholder="Фамилия"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Mail className="mr-1 h-4 w-4" />
                      Email *
                    </Label>
                    <Input
                      type="email"
                      value={author.email}
                      onChange={(e) => updateAuthor(index, 'email', e.target.value)}
                      placeholder="email@example.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Building className="mr-1 h-4 w-4" />
                      Аффилиация *
                    </Label>
                    <Input
                      value={author.affiliation}
                      onChange={(e) => updateAuthor(index, 'affiliation', e.target.value)}
                      placeholder="Организация, университет"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center">
                      <Hash className="mr-1 h-4 w-4" />
                      ORCID ID
                    </Label>
                    <Input
                      value={author.orcid || ''}
                      onChange={(e) => updateAuthor(index, 'orcid', e.target.value)}
                      placeholder="0000-0000-0000-0000"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`corresponding-${index}`}
                      checked={author.isCorresponding}
                      onChange={(e) => updateAuthor(index, 'isCorresponding', e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    <Label htmlFor={`corresponding-${index}`}>
                      Ответственный автор
                    </Label>
                  </div>
                </div>
              </div>
            ))}

            <Button type="button" onClick={addAuthor} variant="outline" className="w-full">
              <Plus className="mr-2 h-4 w-4" />
              Добавить автора
            </Button>
          </CardContent>
        </Card>

        {/* Files */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Upload className="mr-2 h-5 w-5" />
              Файлы
            </CardTitle>
            <CardDescription>
              Загрузите рукопись и дополнительные материалы
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="manuscript">Файл рукописи * (.doc, .docx, .pdf)</Label>
              <Input
                id="manuscript"
                type="file"
                accept=".doc,.docx,.pdf"
                onChange={(e) => handleFileChange(e, 'manuscript')}
                required
              />
              {manuscriptFile && (
                <p className="text-sm text-muted-foreground">
                  Выбран файл: {manuscriptFile.name}
                </p>
              )}
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="supplementary">
                Дополнительные файлы (изображения, таблицы, данные)
              </Label>
              <Input
                id="supplementary"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.xls,.xlsx,.csv"
                onChange={(e) => handleFileChange(e, 'supplementary')}
              />
              {supplementaryFiles.length > 0 && (
                <div className="space-y-1">
                  {supplementaryFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span>{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeSupplementaryFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Cover Letter */}
        <Card>
          <CardHeader>
            <CardTitle>Сопроводительное письмо</CardTitle>
            <CardDescription>
              Дополнительная информация для редактора (необязательно)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={formData.coverLetter}
              onChange={(e) => handleInputChange('coverLetter', e.target.value)}
              placeholder="Опишите значимость вашего исследования, новизну результатов..."
              rows={4}
            />
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Отмена
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Подача статьи...' : 'Подать статью'}
          </Button>
        </div>
      </form>
    </div>
  );
};