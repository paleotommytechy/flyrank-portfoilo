import { AppSettings, ValidationErrors } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  version: '1.0.0',
  profile: {
    fullName: 'Alex Morgan',
    email: 'alex.morgan@flyrank.ai',
    organization: 'FlyRank Labs',
    role: 'Lead AI Engineer & SEO Specialist',
    timezone: 'UTC',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Building next-generation intelligent rank-tracking and automated SEO content workflows.',
  },
  ai: {
    provider: 'openai',
    model: 'gpt-4o',
    apiKey: 'sk-proj-********************************',
    temperature: 0.7,
    maxTokens: 4096,
    systemPrompt: 'You are FlyRank AI, an elite SEO intelligence and search ranking analyst. Provide deeply technical, actionable, and data-driven insights on search performance, keyword clusters, and competitor rankings.',
    monthlyBudgetUsd: 150,
    enableStream: true,
    customEndpoint: '',
  },
  ranking: {
    searchEngines: ['google', 'bing'],
    crawlFrequency: 'daily',
    competitorTrackingLimit: 10,
    minRankDeltaAlert: 3,
    autoAuditOnDrop: true,
    includeSerpFeatures: true,
    geographicRegion: 'US - United States (Global)',
  },
  notifications: {
    emailDigest: true,
    digestFrequency: 'weekly',
    criticalDropAlerts: true,
    aiBudgetWarnings: true,
    competitorSurpassAlerts: true,
    webhookUrl: 'https://hooks.slack.com/services/T00/B00/XXXXX',
    webhookSecret: 'whsec_sample_secret_key',
    webhookEnabled: false,
  },
  appearance: {
    theme: 'dark',
    density: 'cozy',
    reducedMotion: false,
    highContrast: false,
    coloredBadges: true,
  },
  lastUpdated: new Date().toISOString(),
};

export const PROVIDER_MODELS: Record<string, { id: string; name: string; description: string; contextWindow: string }[]> = {
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', description: 'Omni flagship model for reasoning and SEO content scoring', contextWindow: '128k' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', description: 'Fast, cost-efficient model for high-frequency SERP parsing', contextWindow: '128k' },
    { id: 'o1-preview', name: 'o1 Preview', description: 'Advanced reasoning model for complex backlink graph analysis', contextWindow: '128k' },
    { id: 'o3-mini', name: 'o3-mini', description: 'High-speed reasoning model with configurable reasoning effort', contextWindow: '200k' },
  ],
  anthropic: [
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', description: 'State-of-the-art intelligent analysis and long-form content generation', contextWindow: '200k' },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', description: 'Ultra-fast, lightweight model for high-throughput SERP monitoring', contextWindow: '200k' },
    { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', description: 'Deep semantic analysis across extensive domain portfolios', contextWindow: '200k' },
  ],
  gemini: [
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', description: 'Multi-million token context window for full domain indexing', contextWindow: '2M' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', description: 'Sub-second inference for real-time ranking shifts', contextWindow: '1M' },
    { id: 'gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash', description: 'Next-gen multimodal reasoning and tool use', contextWindow: '1M' },
  ],
  ollama: [
    { id: 'llama3.3:70b', name: 'Llama 3.3 (70B)', description: 'High-capability local open-weights model', contextWindow: '128k' },
    { id: 'mistral-large:latest', name: 'Mistral Large', description: 'Local high-precision multilingual analysis', contextWindow: '128k' },
    { id: 'deepseek-r1:32b', name: 'DeepSeek-R1 (32B)', description: 'Reasoning-focused local model for algorithmic penalty diagnosis', contextWindow: '64k' },
  ],
};

export function validateSettings(settings: AppSettings): ValidationErrors {
  const errors: ValidationErrors = {};

  // Profile validation
  if (!settings.profile.fullName.trim()) {
    errors['profile.fullName'] = 'Full name is required';
  }
  if (!settings.profile.email.trim()) {
    errors['profile.email'] = 'Email address is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.profile.email)) {
    errors['profile.email'] = 'Please enter a valid email address';
  }

  // AI Validation
  if (!settings.ai.model?.trim()) {
    errors['ai.model'] = 'Model selection is required';
  }
  if (settings.ai.provider !== 'ollama' && !settings.ai.apiKey?.trim()) {
    errors['ai.apiKey'] = 'API Key is required for cloud providers';
  }
  if (settings.ai.temperature < 0 || settings.ai.temperature > 2) {
    errors['ai.temperature'] = 'Temperature must be between 0.0 and 2.0';
  }
  if (settings.ai.maxTokens < 256 || settings.ai.maxTokens > 32768) {
    errors['ai.maxTokens'] = 'Max tokens must be between 256 and 32,768';
  }
  if (settings.ai.monthlyBudgetUsd < 0) {
    errors['ai.monthlyBudgetUsd'] = 'Monthly budget cannot be negative';
  }
  if (settings.ai.provider === 'ollama' && settings.ai.customEndpoint) {
    try {
      new URL(settings.ai.customEndpoint);
    } catch {
      errors['ai.customEndpoint'] = 'Please enter a valid endpoint URL (e.g. http://localhost:11434)';
    }
  }

  // Ranking Validation
  if (!settings.ranking.searchEngines.length) {
    errors['ranking.searchEngines'] = 'Select at least one search engine to monitor';
  }
  if (settings.ranking.competitorTrackingLimit < 1 || settings.ranking.competitorTrackingLimit > 50) {
    errors['ranking.competitorTrackingLimit'] = 'Competitor limit must be between 1 and 50';
  }
  if (settings.ranking.minRankDeltaAlert < 1) {
    errors['ranking.minRankDeltaAlert'] = 'Delta alert threshold must be at least 1 position';
  }

  // Notification Validation
  if (settings.notifications.webhookEnabled) {
    if (!settings.notifications.webhookUrl.trim()) {
      errors['notifications.webhookUrl'] = 'Webhook URL is required when webhooks are enabled';
    } else {
      try {
        new URL(settings.notifications.webhookUrl);
      } catch {
        errors['notifications.webhookUrl'] = 'Please enter a valid Webhook URL (https://...)';
      }
    }
  }

  return errors;
}

export function exportSettingsAsJson(settings: AppSettings): void {
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(settings, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `flyrank-settings-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

export function parseAndValidateImportedSettings(jsonString: string): { success: boolean; data?: AppSettings; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, error: 'Invalid JSON file structure.' };
    }

    if (!parsed.profile || !parsed.ai || !parsed.ranking || !parsed.notifications || !parsed.appearance) {
      return { success: false, error: 'File is missing required configuration sections (profile, ai, ranking, notifications, appearance).' };
    }

    const merged: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      profile: { ...DEFAULT_SETTINGS.profile, ...parsed.profile },
      ai: { ...DEFAULT_SETTINGS.ai, ...parsed.ai },
      ranking: { ...DEFAULT_SETTINGS.ranking, ...parsed.ranking },
      notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.notifications },
      appearance: { ...DEFAULT_SETTINGS.appearance, ...parsed.appearance },
      lastUpdated: new Date().toISOString(),
    };

    return { success: true, data: merged };
  } catch (err) {
    return { success: false, error: `Failed to parse JSON: ${err instanceof Error ? err.message : 'Unknown syntax error'}` };
  }
}
