'use client';

import { useState, useEffect } from 'react';
import { mockAPI } from '@/lib/mockAPI';
import type { User, Article, Review } from '@/lib/mockAPI';

// Hook для получения пользователя по ID
export function useUser(userId: string | null) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getUserById(userId)
      .then(setUser)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [userId]);

  return { user, loading, error };
}

// Hook для получения статей автора
export function useAuthorArticles(authorId: string | null) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authorId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getArticlesByAuthor(authorId)
      .then(setArticles)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [authorId]);

  return { articles, loading, error, setArticles };
}

// Hook для получения статьи по ID
export function useArticle(articleId: string | null) {
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!articleId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getArticleById(articleId)
      .then(setArticle)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [articleId]);

  return { article, loading, error, setArticle };
}

// Hook для получения рецензий статьи
export function useArticleReviews(articleId: string | null) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!articleId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getReviewsByArticle(articleId)
      .then(setReviews)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [articleId]);

  return { reviews, loading, error, setReviews };
}

// Hook для получения статистики автора
export function useAuthorStats(authorId: string | null) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authorId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getAuthorStats(authorId)
      .then(setStats)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [authorId]);

  return { stats, loading, error };
}

// Hook для получения рецензий рецензента
export function useReviewerReviews(reviewerId: string | null) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reviewerId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    mockAPI.getReviewsByReviewer(reviewerId)
      .then(setReviews)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [reviewerId]);

  return { reviews, loading, error, setReviews };
}

// Hook для поиска статей
export function useSearchArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchArticles = async (query: string, filters?: any) => {
    setLoading(true);
    setError(null);
    
    try {
      const results = await mockAPI.searchArticles(query, filters);
      setArticles(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return { articles, loading, error, searchArticles };
}