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
  private users = [...usersData.users];
  private articles = [...articlesData.articles];
  private reviews = [...reviewsData.reviews];
  private issues = [...journalData.issues];
  private categories = [...journalData.categories];

  // User methods
  async getUserById(id: string): Promise<any> {
    await this.delay();
    return this.users.find(user => user.id === id) || null;
  }

  async getUserByEmail(email: string): Promise<any> {
    await this.delay();
    return this.users.find(user => user.email === email) || null;
  }

  async createUser(userData: any): Promise<any> {
    await this.delay();
    const newUser = {
      ...userData,
      id: `user_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(id: string, updates: any): Promise<any> {
    await this.delay();
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) return null;

    this.users[userIndex] = {
      ...this.users[userIndex],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    return this.users[userIndex];
  }

  // Article methods
  async getArticleById(id: string): Promise<any> {
    await this.delay();
    return this.articles.find(article => article.id === id) || null;
  }

  async getArticlesByAuthor(authorId: string): Promise<any[]> {
    await this.delay();
    return this.articles.filter(article => 
      article.authors.some((author: any) => author.id === authorId) || article.submittedBy === authorId
    );
  }

  async getArticlesByStatus(status: string): Promise<any[]> {
    await this.delay();
    return this.articles.filter(article => article.status === status);
  }

  async createArticle(articleData: any): Promise<any> {
    await this.delay();
    const newArticle = {
      ...articleData,
      id: `art_${new Date().getFullYear()}_${String(this.articles.length + 1).padStart(3, '0')}`,
      submissionDate: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      reviewRounds: [],
      timeline: [{
        status: 'submitted',
        timestamp: new Date().toISOString(),
        note: 'Статья подана автором'
      }]
    };
    
    this.articles.push(newArticle);
    return newArticle;
  }

  async updateArticleStatus(id: string, status: string, note?: string): Promise<any> {
    await this.delay();
    const articleIndex = this.articles.findIndex(article => article.id === id);
    if (articleIndex === -1) return null;

    const timelineEntry = {
      status,
      timestamp: new Date().toISOString(),
      note: note || `Статус изменен на ${status}`
    };

    this.articles[articleIndex] = {
      ...this.articles[articleIndex],
      status,
      lastModified: new Date().toISOString(),
      timeline: [...this.articles[articleIndex].timeline, timelineEntry]
    };

    return this.articles[articleIndex];
  }

  // Review methods
  async getReviewById(id: string): Promise<any> {
    await this.delay();
    return this.reviews.find(review => review.id === id) || null;
  }

  async getReviewsByArticle(articleId: string): Promise<any[]> {
    await this.delay();
    return this.reviews.filter(review => review.articleId === articleId);
  }

  async getReviewsByReviewer(reviewerId: string): Promise<any[]> {
    await this.delay();
    return this.reviews.filter(review => review.reviewerId === reviewerId);
  }

  async createReview(reviewData: any): Promise<any> {
    await this.delay();
    const newReview = {
      ...reviewData,
      id: `review_${Date.now()}`,
      assignedDate: new Date().toISOString()
    };
    
    this.reviews.push(newReview);
    return newReview;
  }

  async submitReview(id: string, reviewData: any): Promise<any> {
    await this.delay();
    const reviewIndex = this.reviews.findIndex(review => review.id === id);
    if (reviewIndex === -1) return null;

    this.reviews[reviewIndex] = {
      ...this.reviews[reviewIndex],
      ...reviewData,
      status: 'completed',
      submittedDate: new Date().toISOString()
    };

    return this.reviews[reviewIndex];
  }

  // Analytics and Statistics
  async getStatistics() {
    await this.delay();
    
    const totalArticles = this.articles.length;
    const submittedArticles = this.articles.filter(a => a.status === 'submitted').length;
    const underReviewArticles = this.articles.filter(a => a.status === 'under_review').length;
    const publishedArticles = this.articles.filter(a => a.status === 'published').length;
    const rejectedArticles = this.articles.filter(a => a.status === 'rejected').length;
    
    const totalReviews = this.reviews.length;
    const completedReviews = this.reviews.filter(r => r.status === 'completed').length;
    const pendingReviews = this.reviews.filter(r => r.status === 'pending').length;
    const overdueReviews = this.reviews.filter(r => 
      r.status === 'pending' && new Date(r.dueDate) < new Date()
    ).length;

    const totalUsers = this.users.length;
    const authors = this.users.filter(u => u.role === 'author').length;
    const reviewers = this.users.filter(u => u.role === 'reviewer').length;
    const editors = this.users.filter(u => u.role === 'editor').length;

    return {
      articles: {
        total: totalArticles,
        submitted: submittedArticles,
        underReview: underReviewArticles,
        published: publishedArticles,
        rejected: rejectedArticles,
        acceptanceRate: totalArticles > 0 ? Math.round((publishedArticles / totalArticles) * 100) : 0
      },
      reviews: {
        total: totalReviews,
        completed: completedReviews,
        pending: pendingReviews,
        overdue: overdueReviews,
        completionRate: totalReviews > 0 ? Math.round((completedReviews / totalReviews) * 100) : 0
      },
      users: {
        total: totalUsers,
        authors,
        reviewers,
        editors
      }
    };
  }

  // Journal data
  async getCategories(): Promise<any[]> {
    await this.delay();
    return this.categories;
  }

  async getIssues(): Promise<any[]> {
    await this.delay();
    return this.issues;
  }

  // Search functionality
  async searchArticles({
    query = '',
    status,
    type,
    category,
    author,
    dateFrom,
    dateTo,
    page = 1,
    limit = 10
  }: {
    query?: string;
    status?: string;
    type?: string;
    category?: string;
    author?: string;
    dateFrom?: Date;
    dateTo?: Date;
    page?: number;
    limit?: number;
  }): Promise<any[]> {
    await this.delay();
    
    let filteredArticles = [...this.articles];

    if (query) {
      const searchTerm = query.toLowerCase();
      filteredArticles = filteredArticles.filter(article =>
        article.title.toLowerCase().includes(searchTerm) ||
        article.abstract.toLowerCase().includes(searchTerm) ||
        article.keywords.some((keyword: string) => keyword.toLowerCase().includes(searchTerm)) ||
        article.authors.some((author: any) => 
          `${author.firstName} ${author.lastName}`.toLowerCase().includes(searchTerm)
        )
      );
    }

    if (status) {
      filteredArticles = filteredArticles.filter(article => article.status === status);
    }

    if (type) {
      filteredArticles = filteredArticles.filter(article => article.type === type);
    }

    if (category) {
      filteredArticles = filteredArticles.filter(article => article.category === category);
    }

    if (author) {
      filteredArticles = filteredArticles.filter(article =>
        article.authors.some((a: any) => a.id === author)
      );
    }

    if (dateFrom) {
      filteredArticles = filteredArticles.filter(article =>
        new Date(article.submissionDate) >= dateFrom
      );
    }

    if (dateTo) {
      filteredArticles = filteredArticles.filter(article =>
        new Date(article.submissionDate) <= dateTo
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    return filteredArticles
      .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
      .slice(startIndex, endIndex);
  }

  async getAllArticles(): Promise<any[]> {
    await this.delay();
    return this.articles;
  }

  async getRecentArticles(limit = 5): Promise<any[]> {
    await this.delay();
    return this.articles
      .sort((a, b) => new Date(b.submissionDate).getTime() - new Date(a.submissionDate).getTime())
      .slice(0, limit);
  }

  // Plagiarism check simulation
  async checkPlagiarism(articleId: string): Promise<any> {
    await this.delay(3000); // Simulate longer processing
    
    const percentage = Math.floor(Math.random() * 30); // 0-30%
    let status: string;
    
    if (percentage < 10) {
      status = 'clean';
    } else if (percentage < 20) {
      status = 'suspicious';
    } else {
      status = 'problematic';
    }

    return {
      id: `plagiarism_${articleId}_${Date.now()}`,
      articleId,
      percentage,
      reportUrl: `/reports/plagiarism/${articleId}.pdf`,
      checkedAt: new Date().toISOString(),
      status
    };
  }

  // Utility method for simulating API delay
  private async delay(ms = 300) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const mockAPI = new MockAPI();
export default mockAPI;