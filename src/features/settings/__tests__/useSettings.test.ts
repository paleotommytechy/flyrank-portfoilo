import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSettings } from '../hooks/useSettings';
import { DEFAULT_SETTINGS } from '../utils/validation';

describe('useSettings Hook', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with default settings and clean state (not dirty)', () => {
    const { result } = renderHook(() => useSettings());

    expect(result.current.settings.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
    expect(result.current.isDirty).toBe(false);
  });

  it('marks state as dirty when a field is updated', () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', 'Jordan Smith');
    });

    expect(result.current.isDirty).toBe(true);
    expect(result.current.settings.profile.fullName).toBe('Jordan Smith');
  });

  it('restores clean state and original values when changes are discarded', () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', 'Changed Name');
    });
    expect(result.current.isDirty).toBe(true);

    act(() => {
      result.current.discardChanges();
    });

    expect(result.current.isDirty).toBe(false);
    expect(result.current.settings.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
  });

  it('saves settings to localStorage and resets isDirty', () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('ai', 'temperature', 0.9);
    });

    let saveResult: { success: boolean } = { success: false };
    act(() => {
      saveResult = result.current.saveSettings();
    });

    expect(saveResult.success).toBe(true);
    expect(result.current.isDirty).toBe(false);

    const stored = JSON.parse(localStorage.getItem('flyrank_app_settings') || '{}');
    expect(stored.ai.temperature).toBe(0.9);
  });

  it('resets to factory defaults', () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', 'Customized User');
      result.current.saveSettings();
    });

    act(() => {
      result.current.resetToDefaults();
    });

    expect(result.current.settings.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
    expect(result.current.isDirty).toBe(false);
  });
});
