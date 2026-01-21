export interface User {
  id: string;
  email: string;
  username: string;
  role: 'ADMIN' | 'ANALYST' | 'VIEWER';
  createdAt: string;
}

export interface Source {
  id: string;
  name: string;
  type: 'RSS' | 'API' | 'WEB_SCRAPER' | 'INTERNAL';
  url: string;
  description?: string;
  enabled: boolean;
  lastFetchAt?: string;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    items: number;
  };
}

export interface Tag {
  id: string;
  name: string;
  color?: string;
}

export interface Item {
  id: string;
  title: string;
  description?: string;
  content?: string;
  url?: string;
  publishedAt: string;
  fetchedAt: string;
  contentHash: string;
  score: number;
  metadata?: any;
  status: 'UNREAD' | 'READ' | 'ARCHIVED' | 'FLAGGED';
  createdAt: string;
  updatedAt: string;
  sourceId: string;
  source: Pick<Source, 'id' | 'name' | 'type'>;
  tags: Tag[];
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sourceId?: string;
  minScore?: number;
  maxScore?: number;
  status?: 'UNREAD' | 'READ' | 'ARCHIVED' | 'FLAGGED';
  tag?: string;
  sortBy?: 'publishedAt' | 'score' | 'fetchedAt' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface ItemStats {
  total: number;
  unread: number;
  critical: number;
  today: number;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
