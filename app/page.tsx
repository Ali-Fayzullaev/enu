'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, FileText, Users, CheckSquare } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">EJMCA</h1>
                <p className="text-sm text-gray-600">European Journal of Medical and Clinical Anthropology</p>
              </div>
            </div>
            <div className="space-x-4">
              <Button variant="outline" asChild>
                <Link href="/auth/login">Вход</Link>
              </Button>
              <Button asChild>
                <Link href="/auth/register">Регистрация</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Платформа для управления научными публикациями
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Современная система для подачи статей, проведения двойного слепого рецензирования 
            и управления полным циклом научных публикаций в области медицинской антропологии.
          </p>
          <div className="space-x-4">
            <Button size="lg" asChild>
              <Link href="/auth/register">
                Начать работу
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/about">
                Узнать больше
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">
              Возможности платформы
            </h3>
            <p className="text-xl text-gray-600">
              Полный набор инструментов для современного научного журнала
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* For Authors */}
            <Card>
              <CardHeader>
                <FileText className="h-10 w-10 text-blue-600 mb-4" />
                <CardTitle>Для авторов</CardTitle>
                <CardDescription>
                  Простая подача статей и отслеживание их статуса
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Онлайн подача рукописей</li>
                  <li>• Отслеживание статуса рецензирования</li>
                  <li>• Управление соавторами</li>
                  <li>• Загрузка дополнительных материалов</li>
                </ul>
              </CardContent>
            </Card>

            {/* For Reviewers */}
            <Card>
              <CardHeader>
                <CheckSquare className="h-10 w-10 text-green-600 mb-4" />
                <CardTitle>Для рецензентов</CardTitle>
                <CardDescription>
                  Удобная система проведения рецензирования
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Двойное слепое рецензирование</li>
                  <li>• Структурированные формы оценки</li>
                  <li>• Система напоминаний о сроках</li>
                  <li>• История выполненных рецензий</li>
                </ul>
              </CardContent>
            </Card>

            {/* For Editors */}
            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-purple-600 mb-4" />
                <CardTitle>Для редакторов</CardTitle>
                <CardDescription>
                  Полное управление редакционным процессом
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li>• Назначение рецензентов</li>
                  <li>• Управление workflow статей</li>
                  <li>• Аналитика и отчеты</li>
                  <li>• Коммуникация с авторами</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-3xl font-bold text-white mb-6">
            Присоединяйтесь к научному сообществу
          </h3>
          <p className="text-xl text-blue-100 mb-8">
            Начните публиковать свои исследования уже сегодня
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link href="/auth/register">
              Создать аккаунт
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="h-6 w-6" />
                <span className="text-lg font-bold">EJMCA</span>
              </div>
              <p className="text-gray-400">
                Европейский журнал медицинской и клинической антропологии
              </p>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Ссылки</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/about" className="hover:text-white">О журнале</Link></li>
                <li><Link href="/guidelines" className="hover:text-white">Требования к статьям</Link></li>
                <li><Link href="/ethics" className="hover:text-white">Этика публикаций</Link></li>
                <li><Link href="/contact" className="hover:text-white">Контакты</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Поддержка</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/help" className="hover:text-white">Помощь</Link></li>
                <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
                <li><Link href="/privacy" className="hover:text-white">Политика конфиденциальности</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>&copy; 2024 EJMCA. Все права защищены.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}