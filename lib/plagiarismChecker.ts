import { PlagiarismReport } from '@/types';

export class PlagiarismChecker {
  private static instance: PlagiarismChecker;
  private reports: Map<string, PlagiarismReport> = new Map();

  private constructor() {}

  static getInstance(): PlagiarismChecker {
    if (!PlagiarismChecker.instance) {
      PlagiarismChecker.instance = new PlagiarismChecker();
    }
    return PlagiarismChecker.instance;
  }

  // Симуляция проверки плагиата
  async checkPlagiarism(articleId: string, title: string): Promise<PlagiarismReport> {
    // Симуляция времени проверки
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Генерация случайного результата для демонстрации
    const percentage = Math.floor(Math.random() * 30); // 0-30%
    let status: 'clean' | 'suspicious' | 'problematic';
    
    if (percentage < 10) {
      status = 'clean';
    } else if (percentage < 20) {
      status = 'suspicious';
    } else {
      status = 'problematic';
    }

    const report: PlagiarismReport = {
      id: `plagiarism_${articleId}_${Date.now()}`,
      articleId,
      percentage,
      reportUrl: `/reports/plagiarism/${articleId}.pdf`,
      checkedAt: new Date(),
      status
    };

    this.reports.set(articleId, report);
    return report;
  }

  getReport(articleId: string): PlagiarismReport | undefined {
    return this.reports.get(articleId);
  }

  getAllReports(): PlagiarismReport[] {
    return Array.from(this.reports.values());
  }

  // Проверка статуса по проценту плагиата
  static getStatusByPercentage(percentage: number): 'clean' | 'suspicious' | 'problematic' {
    if (percentage < 10) return 'clean';
    if (percentage < 20) return 'suspicious';
    return 'problematic';
  }

  // Рекомендации по результатам проверки
  static getRecommendation(percentage: number): string {
    if (percentage < 10) {
      return 'Статья прошла проверку на плагиат. Уровень совпадений приемлемый.';
    } else if (percentage < 20) {
      return 'Обнаружены подозрительные совпадения. Рекомендуется дополнительная проверка редактором.';
    } else {
      return 'Высокий уровень плагиата. Статья требует серьезной доработки или отклонения.';
    }
  }
}

export const plagiarismChecker = PlagiarismChecker.getInstance();