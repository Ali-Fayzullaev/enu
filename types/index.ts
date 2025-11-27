// User roles and authentication types
export enum UserRole {
  AUTHOR = 'author',
  REVIEWER = 'reviewer',
  EDITOR = 'editor',
  ADMIN = 'admin'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  affiliation?: string;
  orcid?: string;
  role: UserRole;
  status: UserStatus;
  expertise?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Article types
export enum ArticleStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  REVISION_REQUIRED = 'revision_required',
  REVISED = 'revised',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  PUBLISHED = 'published',
  WITHDRAWN = 'withdrawn'
}

export enum ArticleType {
  RESEARCH = 'research',
  REVIEW = 'review',
  CASE_STUDY = 'case_study',
  SHORT_COMMUNICATION = 'short_communication',
  EDITORIAL = 'editorial'
}

export interface ArticleAuthor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  affiliation: string;
  orcid?: string;
  isCorresponding: boolean;
  order: number;
}

export interface Article {
  id: string;
  title: string;
  abstract: string;
  keywords: string[];
  type: ArticleType;
  status: ArticleStatus;
  authors: ArticleAuthor[];
  correspondingAuthor: ArticleAuthor;
  submittedBy: string; // User ID
  manuscriptFile?: string; // File path/URL
  supplementaryFiles?: string[]; // File paths/URLs
  submissionDate: Date;
  lastModified: Date;
  reviewDeadline?: Date;
  revisionDeadline?: Date;
  publishedDate?: Date;
  doi?: string;
  volume?: number;
  issue?: number;
  pages?: string;
  reviewRounds: ReviewRound[];
  editorNotes?: string;
  withdrawalReason?: string;
}

// Review types
export enum ReviewStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  DECLINED = 'declined',
  OVERDUE = 'overdue'
}

export enum ReviewDecision {
  ACCEPT = 'accept',
  MINOR_REVISION = 'minor_revision',
  MAJOR_REVISION = 'major_revision',
  REJECT = 'reject'
}

export enum ReviewCriteria {
  ORIGINALITY = 'originality',
  METHODOLOGY = 'methodology',
  RESULTS = 'results',
  DISCUSSION = 'discussion',
  REFERENCES = 'references',
  PRESENTATION = 'presentation',
  SIGNIFICANCE = 'significance'
}

export interface ReviewCriteriaScore {
  criteria: ReviewCriteria;
  score: number; // 1-5 scale
  comment?: string;
}

export interface Review {
  id: string;
  articleId: string;
  reviewerId: string;
  roundNumber: number;
  status: ReviewStatus;
  decision?: ReviewDecision;
  overallScore?: number; // 1-5 scale
  criteriaScores: ReviewCriteriaScore[];
  confidentialComments: string; // Comments to editor
  authorComments: string; // Comments to author
  attachments?: string[]; // File paths/URLs
  assignedDate: Date;
  dueDate: Date;
  submittedDate?: Date;
  timeExtensions: number; // Days extended
}

export interface ReviewRound {
  roundNumber: number;
  startDate: Date;
  endDate?: Date;
  reviews: Review[];
  editorDecision?: ReviewDecision;
  editorComments?: string;
}

// Editorial workflow types
export interface EditorialAssignment {
  id: string;
  articleId: string;
  editorId: string;
  assignedDate: Date;
  isHandlingEditor: boolean;
}

export interface ReviewerInvitation {
  id: string;
  articleId: string;
  reviewerId: string;
  invitedBy: string; // Editor ID
  invitedDate: Date;
  dueDate: Date;
  status: 'pending' | 'accepted' | 'declined';
  declinationReason?: string;
  respondedDate?: Date;
}

// File management types
export interface FileUpload {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string;
  uploadedBy: string; // User ID
  uploadedDate: Date;
  description?: string;
  isConfidential: boolean; // For review files
}

// Dashboard data types
export interface DashboardStats {
  totalArticles: number;
  pendingReviews: number;
  overdueReviews: number;
  recentSubmissions: number;
  acceptanceRate: number;
  averageReviewTime: number; // Days
}

export interface AuthorDashboardData {
  articles: Article[];
  stats: {
    totalSubmissions: number;
    underReview: number;
    published: number;
    rejected: number;
  };
}

export interface ReviewerDashboardData {
  assignedReviews: Review[];
  completedReviews: Review[];
  stats: {
    totalReviews: number;
    pendingReviews: number;
    averageReviewTime: number;
    onTimeCompletionRate: number;
  };
}

export interface EditorDashboardData {
  articlesUnderManagement: Article[];
  pendingAssignments: Article[];
  overdueReviews: Review[];
  stats: DashboardStats;
}

// Form types
export interface ArticleSubmissionForm {
  title: string;
  abstract: string;
  keywords: string[];
  type: ArticleType;
  authors: Omit<ArticleAuthor, 'id'>[];
  manuscriptFile: File;
  supplementaryFiles: File[];
  coverLetter?: string;
}

export interface ReviewForm {
  decision: ReviewDecision;
  overallScore: number;
  criteriaScores: ReviewCriteriaScore[];
  confidentialComments: string;
  authorComments: string;
  attachments: File[];
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Filter and search types
export interface ArticleFilter {
  status?: ArticleStatus[];
  type?: ArticleType[];
  dateFrom?: Date;
  dateTo?: Date;
  author?: string;
  keyword?: string;
}

export interface ReviewFilter {
  status?: ReviewStatus[];
  dateFrom?: Date;
  dateTo?: Date;
  reviewer?: string;
  overdue?: boolean;
}

// Notification types
export enum NotificationType {
  ARTICLE_SUBMITTED = 'article_submitted',
  REVIEW_ASSIGNED = 'review_assigned',
  REVIEW_SUBMITTED = 'review_submitted',
  REVISION_REQUESTED = 'revision_requested',
  ARTICLE_ACCEPTED = 'article_accepted',
  ARTICLE_REJECTED = 'article_rejected',
  DEADLINE_REMINDER = 'deadline_reminder',
  ARTICLE_PUBLISHED = 'article_published'
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  actionUrl?: string;
  articleId?: string;
  reviewId?: string;
}