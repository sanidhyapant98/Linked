export interface User {
  id: string;
  email: string;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ClickStat {
  date: string;
  count: number;
}

export interface LinkItem {
  id: string;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: string;
  updatedAt: string;
  clickStats?: ClickStat[];
  _count?: {
    clickStats: number;
  };
}

export interface LinkStatsResponse {
  id: string;
  shortCode: string;
  originalUrl: string;
  clicks: number;
  clickStats: ClickStat[];
}
