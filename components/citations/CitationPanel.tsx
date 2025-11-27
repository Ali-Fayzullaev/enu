'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Copy, 
  Download, 
  BookOpen, 
  Quote,
  FileText,
  Check
} from 'lucide-react';
import { Article } from '@/types';
import { CitationGenerator } from '@/lib/citationGenerator';
import { toast } from 'sonner';

interface CitationPanelProps {
  article: Article;
}

export default function CitationPanel({ article }: CitationPanelProps) {
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);
  
  const citations = CitationGenerator.generateCitation(article);
  const bibTeX = CitationGenerator.generateBibTeX(article);
  const ris = CitationGenerator.generateRIS(article);
  const endNote = CitationGenerator.generateEndNote(article);

  const handleCopy = (text: string, format: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFormat(format);
    toast.success(`Цитата в формате ${format.toUpperCase()} скопирована`);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  const handleDownload = (content: string, format: string) => {
    const filename = `${article.id}_citation.${format === 'bibtex' ? 'bib' : format}`;
    CitationGenerator.downloadCitation(content, filename, format);
    toast.success(`Цитата в формате ${format.toUpperCase()} скачана`);
  };

  const CitationCard = ({ 
    title, 
    content, 
    format, 
    description 
  }: { 
    title: string;
    content: string;
    format: string;
    description: string;
  }) => (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <Badge variant="outline" className="text-xs">{format}</Badge>
        </div>
        <p className="text-xs text-gray-600">{description}</p>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <Textarea
          value={content}
          readOnly
          className="font-mono text-xs resize-none"
          rows={Math.min(content.split('\n').length + 1, 6)}
        />
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCopy(content, format)}
            className="flex-1"
          >
            {copiedFormat === format ? (
              <Check className="h-3 w-3 mr-1" />
            ) : (
              <Copy className="h-3 w-3 mr-1" />
            )}
            {copiedFormat === format ? 'Скопировано' : 'Копировать'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload(content, format.toLowerCase())}
          >
            <Download className="h-3 w-3 mr-1" />
            Скачать
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  if (article.status !== 'published') {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Quote className="h-5 w-5" />
            Цитирование
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <BookOpen className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">
              Цитирование будет доступно после публикации статьи
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Quote className="h-5 w-5" />
          Цитирование статьи
        </CardTitle>
        <div className="text-sm text-gray-600">
          Выберите нужный формат цитирования или экспорта
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="formats" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="formats">Форматы цитирования</TabsTrigger>
            <TabsTrigger value="export">Экспорт для БД</TabsTrigger>
          </TabsList>
          
          <TabsContent value="formats" className="space-y-4 mt-4">
            <CitationCard
              title="IEEE"
              content={citations.ieee}
              format="IEEE"
              description="Стандарт IEEE для технических публикаций"
            />
            
            <CitationCard
              title="APA"
              content={citations.apa}
              format="APA"
              description="American Psychological Association"
            />
            
            <CitationCard
              title="Chicago"
              content={citations.chicago}
              format="Chicago"
              description="Chicago Manual of Style"
            />
            
            <CitationCard
              title="Harvard"
              content={citations.harvard}
              format="Harvard"
              description="Harvard referencing system"
            />
            
            <CitationCard
              title="ГОСТ"
              content={citations.gost}
              format="ГОСТ"
              description="ГОСТ Р 7.0.5-2008 (российский стандарт)"
            />
          </TabsContent>
          
          <TabsContent value="export" className="space-y-4 mt-4">
            <CitationCard
              title="BibTeX"
              content={bibTeX}
              format="BibTeX"
              description="Для LaTeX и научных публикаций"
            />
            
            <CitationCard
              title="RIS"
              content={ris}
              format="RIS"
              description="Research Information Systems format"
            />
            
            <CitationCard
              title="EndNote"
              content={endNote}
              format="EndNote"
              description="Для менеджера литературы EndNote"
            />
          </TabsContent>
        </Tabs>

        {article.doi && (
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-blue-800">DOI</span>
            </div>
            <code className="text-sm font-mono text-blue-700">{article.doi}</code>
            <Button
              variant="link"
              className="p-0 h-auto text-blue-600 ml-2"
              onClick={() => handleCopy(article.doi!, 'DOI')}
            >
              <Copy className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}