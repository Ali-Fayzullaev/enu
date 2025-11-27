import usersData from './db/users.json';
import articlesData from './db/articles.json';
import reviewsData from './db/reviews.json';
import journalData from './db/journal.json';
import { 
  User, 
  Article, 
  Review, 
  UserRole, 
  ArticleStatus,
  ArticleType,
  ReviewStatus,
  Issue,
  Category
} from '@/types';

class MockAPI {
  private users = usersData.users as any[];
  private articles = articlesData.articles as any[];
  private reviews = reviewsData.reviews as any[];
  private issues = journalData.issues as any[];
  private categories = journalData.categories as any[];

  // Users
  async getUserById(id: string): Promise<User | null> {
    await this.delay(200);
    return this.users.find(user => user.id === id) || null;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    await this.delay(300);
    return this.users.find(user => user.email === email) || null;
  }

  async createUser(userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    await this.delay(500);
    
    const newUser: User = {
      ...userData,
      id: `user_${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    await this.delay(300);
    
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;
    
    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updates,
        updatedAt: new Date()
    };
    
    return this.users[userIndex];
  }

  // Articles
  async getArticleById(id: string): Promise<Article | null> {
    await this.delay(200);
    return this.articles.find(article => article.id === id) || null;
  }

  async getArticlesByAuthor(authorId: string): Promise<Article[]> {
    await this.delay(300);
    return this.articles.filter(article => article.submittedBy === authorId);
  }

  async getArticlesByStatus(status: string): Promise<Article[]> {
    await this.delay(300);
    return this.articles.filter(article => article.status === status);
  }

  async createArticle(articleData: Omit<Article, 'id' | 'submissionDate' | 'lastModified' | 'timeline'>): Promise<Article> {
    await this.delay(800);
    
    const newArticle = {
      ...articleData,
      id: `art_${new Date().getFullYear()}_${String(this.articles.length + 1).padStart(3, '0')}`,
      submissionDate: new Date(),
      lastModified: new Date(),
      isOriginalityConfirmed: false,
      timeline: [
        {
          status: 'submitted',
          timestamp: new Date(),
          note: 'Статья подана автором'
        }
      ],
      reviewRounds: []
    };
    
    this.articles.push(newArticle);
    return newArticle;
  }

  async updateArticleStatus(id: string, status: string, note?: string): Promise<Article | null> {
    await this.delay(400);
    
    const articleIndex = this.articles.findIndex(article => article.id === id);
    if (articleIndex === -1) return null;
    
    const timelineEntry = {
      status,
      timestamp: new Date().toISOString(),
      note: note || `Статус изменен на: ${status}`
    };
    
    this.articles[articleIndex] = {
      ...this.articles[articleIndex],
      status,
      lastModified: new Date().toISOString(),
      timeline: [...this.articles[articleIndex].timeline, timelineEntry]
    };
    
    return this.articles[articleIndex];
  }

  // Reviews
  async getReviewById(id: string): Promise<Review | null> {
    await this.delay(200);
    return this.reviews.find(review => review.id === id) || null;
  }

  async getReviewsByArticle(articleId: string): Promise<Review[]> {
    await this.delay(300);
    return this.reviews.filter(review => review.articleId === articleId);
  }

  async getReviewsByReviewer(reviewerId: string): Promise<Review[]> {
    await this.delay(300);
    return this.reviews.filter(review => review.reviewerId === reviewerId);
  }

  async createReview(reviewData: Omit<Review, 'id' | 'assignedDate'>): Promise<Review> {
    await this.delay(600);
    
    const newReview: Review = {
      ...reviewData,
      id: `rev_${Date.now()}`,
      assignedDate: new Date().toISOString()
    };
    
    this.reviews.push(newReview);
    return newReview;
  }

  async submitReview(id: string, reviewData: Partial<Review>): Promise<Review | null> {
    await this.delay(500);
    
    const reviewIndex = this.reviews.findIndex(review => review.id === id);
    if (reviewIndex === -1) return null;
    
    this.reviews[reviewIndex] = {
      ...this.reviews[reviewIndex],
      ...reviewData,
      status: 'completed',
        submittedDate: new Date()
    };
    
    return this.reviews[reviewIndex];
  }

  // Statistics
  async getAuthorStats(authorId: string) {
    await this.delay(300);
    
    const authorArticles = this.articles.filter(article => article.submittedBy === authorId);
    
    return {
      totalSubmissions: authorArticles.length,
      underReview: authorArticles.filter(a => a.status === 'under_review').length,
      published: authorArticles.filter(a => a.status === 'published').length,
      rejected: authorArticles.filter(a => a.status === 'rejected').length,
      accepted: authorArticles.filter(a => a.status === 'accepted').length
    };
  }

  async getReviewerStats(reviewerId: string) {
    await this.delay(300);
    
    const reviewerReviews = this.reviews.filter(review => review.reviewerId === reviewerId);
    const completedReviews = reviewerReviews.filter(r => r.status === 'completed');
    
    // Calculate average review time
    const reviewTimes = completedReviews
      .filter(r => r.submittedDate && r.assignedDate)
      .map(r => {
        const assigned = new Date(r.assignedDate);
        const submitted = new Date(r.submittedDate!);
        return Math.floor((submitted.getTime() - assigned.getTime()) / (1000 * 60 * 60 * 24));
      });
    
    const avgReviewTime = reviewTimes.length > 0 
      ? Math.round(reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length)
      : 0;
    
    // Calculate on-time completion rate
    const onTimeReviews = completedReviews.filter(r => {
      if (!r.submittedDate || !r.dueDate) return false;
      return new Date(r.submittedDate) <= new Date(r.dueDate);
    });
    
    const onTimeRate = completedReviews.length > 0 
      ? Math.round((onTimeReviews.length / completedReviews.length) * 100)
      : 0;
    
    return {
      totalReviews: reviewerReviews.length,
      pendingReviews: reviewerReviews.filter(r => ['pending', 'in_progress'].includes(r.status)).length,
      averageReviewTime: avgReviewTime,
      onTimeCompletionRate: onTimeRate
    };
  }

  // Journal data
  async getCategories(): Promise<Category[]> {
    await this.delay(100);
    return this.categories;
  }

  async getIssues(): Promise<Issue[]> {
    await this.delay(200);
    return this.issues;
  }

  async getCitationFormats() {
    await this.delay(100);
    return this.citationFormats;
  }

  // Generate citation
  async generateCitation(articleId: string, format: string): Promise<string | null> {
    await this.delay(200);
    
    const article = this.articles.find(a => a.id === articleId);
    if (!article) return null;
    
    const formatTemplate = this.citationFormats[format as keyof typeof this.citationFormats];
    if (!formatTemplate) return null;
    
    // Mock citation generation
    const authors = article.authors.map(a => `${a.firstName} ${a.lastName}`).join(', ');
    const year = new Date(article.submissionDate).getFullYear();
    
    return formatTemplate
      .replace('{authors}', authors)
      .replace('{title}', article.title)
      .replace('{journal}', 'European Journal of Medical and Clinical Anthropology')
      .replace('{volume}', '1')
      .replace('{issue}', '1')
      .replace('{pages}', '1-15')
      .replace('{year}', year.toString())
      .replace('{index}', '1');
  }

  // Simulate network delay
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Search functionality
  async searchArticles(query: string, filters?: {
    status?: string[];
    category?: string;
    author?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<Article[]> {
    await this.delay(400);
    
    let results = this.articles;
    
    // Text search
    if (query) {
      const searchTerms = query.toLowerCase().split(' ');
      results = results.filter(article => {
        const searchText = `${article.title} ${article.abstract} ${article.keywords.join(' ')}`.toLowerCase();
        return searchTerms.some(term => searchText.includes(term));
      });
    }
    
    // Filters
    if (filters) {
      if (filters.status?.length) {
        results = results.filter(article => filters.status!.includes(article.status));
      }
      
      if (filters.category) {
        results = results.filter(article => article.category === filters.category);
      }
      
      if (filters.author) {
        results = results.filter(article => 
          article.authors.some(author => 
            `${author.firstName} ${author.lastName}`.toLowerCase().includes(filters.author!.toLowerCase())
          )
        );
      }
      
      if (filters.dateFrom) {
        results = results.filter(article => 
          new Date(article.submissionDate) >= new Date(filters.dateFrom!)
        );
      }
      
      if (filters.dateTo) {
        results = results.filter(article => 
          new Date(article.submissionDate) <= new Date(filters.dateTo!)
        );
      }
    }
    
    return results;
  }
}

// Singleton instance
export const mockAPI = new MockAPI();

// Citation formats
const citationFormats = {
  apa: '{authors} ({year}). {title}. {journal}, {volume}({issue}), {pages}.',
  mla: '{authors}. "{title}." {journal}, vol. {volume}, no. {issue}, {year}, pp. {pages}.',
  chicago: '{authors}. "{title}." {journal} {volume}, no. {issue} ({year}): {pages}.'
};

// Export the API instance and types
export type { User, Article, Review, Issue, Category };