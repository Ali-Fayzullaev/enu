'use client';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ArticleSubmissionForm } from '@/components/articles/ArticleSubmissionForm';

export default function SubmitArticlePage() {
  return (
    <DashboardLayout>
      <ArticleSubmissionForm />
    </DashboardLayout>
  );
}