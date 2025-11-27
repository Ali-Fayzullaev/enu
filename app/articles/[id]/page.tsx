'use client';

import { Suspense } from 'react';
import ArticleDetailsPage from '@/components/articles/ArticleDetailsPage';

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  return (
    <div className="container mx-auto px-4 py-6">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p>Загружаю статью...</p>
          </div>
        </div>
      }>
        <ArticleDetailsPage articleId={id} />
      </Suspense>
    </div>
  );
}