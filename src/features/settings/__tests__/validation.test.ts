import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  parseAndValidateImportedSettings,
  validateSettings,
} from '../utils/validation';
import { AppSettings } from '../types';

describe('Settings Validation', () => {
  it('passes validation for DEFAULT_SETTINGS', () => {
    const errors = validateSettings(DEFAULT_SETTINGS);
    expect(Object.keys(errors).length).toBe(0);
  });

  it('validates profile full name and email', () => {
    const invalidSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      profile: {
        ...DEFAULT_SETTINGS.profile,
        fullName: '',
        email: 'not-an-email',
      },
    };

    const errors = validateSettings(invalidSettings);
    expect(errors['profile.fullName']).toBeDefined();
    expect(errors['profile.email']).toBeDefined();
  });

  it('validates AI API key for cloud providers', () => {
    const invalidSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ai: {
        ...DEFAULT_SETTINGS.ai,
        provider: 'openai',
        apiKey: '',
      },
    };

    const errors = validateSettings(invalidSettings);
    expect(errors['ai.apiKey']).toBeDefined();
  });

  it('allows empty API key for local Ollama provider', () => {
    const ollamaSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ai: {
        ...DEFAULT_SETTINGS.ai,
        provider: 'ollama',
        apiKey: '',
      },
    };

    const errors = validateSettings(ollamaSettings);
    expect(errors['ai.apiKey']).toBeUndefined();
  });

  it('validates temperature and token limits', () => {
    const invalidSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ai: {
        ...DEFAULT_SETTINGS.ai,
        temperature: 3.5,
        maxTokens: 50,
      },
    };

    const errors = validateSettings(invalidSettings);
    expect(errors['ai.temperature']).toBeDefined();
    expect(errors['ai.maxTokens']).toBeDefined();
  });

  it('validates search engine selections', () => {
    const invalidSettings: AppSettings = {
      ...DEFAULT_SETTINGS,
      ranking: {
        ...DEFAULT_SETTINGS.ranking,
        searchEngines: [],
      },
    };

    const errors = validateSettings(invalidSettings);
    expect(errors['ranking.searchEngines']).toBeDefined();
  });

  it('validates webhook URL when webhook is enabled', () => {
    const invalidWebhook: AppSettings = {
      ...DEFAULT_SETTINGS,
      notifications: {
        ...DEFAULT_SETTINGS.notifications,
        webhookEnabled: true,
        webhookUrl: 'not-a-valid-url',
      },
    };

    const errors = validateSettings(invalidWebhook);
    expect(errors['notifications.webhookUrl']).toBeDefined();
  });
});

describe('JSON Import Validation', () => {
  it('successfully parses valid exported JSON settings', () => {
    const jsonStr = JSON.stringify(DEFAULT_SETTINGS);
    const result = parseAndValidateImportedSettings(jsonStr);

    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
  });

  it('fails gracefully on invalid or corrupted JSON', () => {
    const result = parseAndValidateImportedSettings('{ corrupted: true, ');
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('fails if required sections are missing', () => {
    const result = parseAndValidateImportedSettings(JSON.stringify({ someKey: 123 }));
    expect(result.success).toBe(false);
    expect(result.error).toContain('missing required configuration sections');
  });
});
