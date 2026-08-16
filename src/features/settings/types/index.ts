export type AIProvider = 'openai' | 'anthropic' | 'gemini' | 'ollama';

export interface AISettings {
  provider: AIProvider;
  model: string;
  apiKey: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  monthlyBudgetUsd: number;
  enableStream: boolean;
  customEndpoint?: string;
}

export type SearchEngine = 'google' | 'bing' | 'duckduckgo' | 'baidu';
export type CrawlFrequency = 'realtime' | 'daily' | 'weekly';

export interface RankingSettings {
  searchEngines: SearchEngine[];
  crawlFrequency: CrawlFrequency;
  competitorTrackingLimit: number;
  minRankDeltaAlert: number;
  autoAuditOnDrop: boolean;
  includeSerpFeatures: boolean;
  geographicRegion: string;
}

export interface ProfileSettings {
  fullName: string;
  email: string;
  organization: string;
  role: string;
  timezone: string;
  avatarUrl: string;
  bio: string;
}

export type NotificationChannel = 'email' | 'in_app' | 'slack_webhook';

export interface NotificationSettings {
  emailDigest: boolean;
  digestFrequency: 'daily' | 'weekly';
  criticalDropAlerts: boolean;
  aiBudgetWarnings: boolean;
  competitorSurpassAlerts: boolean;
  webhookUrl: string;
  webhookSecret: string;
  webhookEnabled: boolean;
}

export type ThemeMode = 'system' | 'light' | 'dark';
export type UiDensity = 'compact' | 'cozy' | 'comfortable';

export interface AppearanceSettings {
  theme: ThemeMode;
  density: UiDensity;
  reducedMotion: boolean;
  highContrast: boolean;
  coloredBadges: boolean;
}

export interface AppSettings {
  profile: ProfileSettings;
  ai: AISettings;
  ranking: RankingSettings;
  notifications: NotificationSettings;
  appearance: AppearanceSettings;
  lastUpdated?: string;
  version: string;
}

export type SettingsTabId = 'ai' | 'ranking' | 'profile' | 'notifications' | 'appearance' | 'data';

export interface ValidationErrors {
  [key: string]: string;
}

export interface SaveResult {
  success: boolean;
  errors?: ValidationErrors;
  error?: string;
}
