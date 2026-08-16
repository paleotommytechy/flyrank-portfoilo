import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSettings } from '../hooks/useSettings';
import { DEFAULT_SETTINGS } from '../utils/validation';

describe('useSettings Hook', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('initializes with default settings and clean state (not dirty)', () => {
    const { result } = renderHook(() => useSettings());

    expect(result.current.settings.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
    expect(result.current.isDirty).toBe(false);
    expect(result.current.isSaving).toBe(false);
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

  it('successfully saves settings asynchronously and resets isDirty', async () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('ai', 'temperature', 0.9);
    });

    let savePromise: ReturnType<typeof result.current.saveSettings>;
    await act(async () => {
      savePromise = result.current.saveSettings({ delayMs: 10 });
      await savePromise;
    });

    const res = await savePromise!;
    expect(res.success).toBe(true);
    expect(result.current.isDirty).toBe(false);

    const stored = JSON.parse(localStorage.getItem('flyrank_app_settings') || '{}');
    expect(stored.ai.temperature).toBe(0.9);
  });

  it('blocks submission and returns errors when validation fails', async () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', '');
      result.current.updateField('profile', 'email', 'invalid-email');
    });

    let res: { success: boolean; errors?: Record<string, string> } = { success: true };
    await act(async () => {
      res = await result.current.saveSettings({ delayMs: 0 });
    });

    expect(res.success).toBe(false);
    expect(res.errors).toBeDefined();
    expect(res.errors?.['profile.fullName']).toBe('Full name is required');
    expect(res.errors?.['profile.email']).toBe('Please enter a valid email address');
    expect(result.current.isDirty).toBe(true);
    expect(result.current.errors['profile.fullName']).toBeDefined();
  });

  it('clears specific error when user edits the invalid field', async () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', '');
    });

    await act(async () => {
      await result.current.saveSettings({ delayMs: 0 });
    });
    expect(result.current.errors['profile.fullName']).toBeDefined();

    act(() => {
      result.current.updateField('profile', 'fullName', 'Fixed Name');
    });
    expect(result.current.errors['profile.fullName']).toBeUndefined();
  });

  it('prevents accidental duplicate concurrent submissions', async () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      result.current.updateField('profile', 'fullName', 'Alex Concurrent');
    });

    let firstPromise: Promise<unknown>;
    let secondPromise: Promise<unknown>;

    await act(async () => {
      firstPromise = result.current.saveSettings({ delayMs: 50 });
      secondPromise = result.current.saveSettings({ delayMs: 50 });
      await Promise.all([firstPromise, secondPromise]);
    });

    const firstRes = await firstPromise!;
    const secondRes = await secondPromise!;

    expect(firstRes).toEqual({ success: true });
    expect(secondRes).toEqual(
      expect.objectContaining({
        success: false,
        error: expect.stringContaining('already in progress'),
      })
    );
  });

  it('handles storage failure gracefully and reports error', async () => {
    const { result } = renderHook(() => useSettings());

    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('QuotaExceededError: Local storage is full');
    });

    act(() => {
      result.current.updateField('profile', 'fullName', 'Test Name');
    });

    let res: { success: boolean; error?: string } = { success: true };
    await act(async () => {
      res = await result.current.saveSettings({ delayMs: 0 });
    });

    expect(res.success).toBe(false);
    expect(res.error).toContain('QuotaExceededError');
    expect(result.current.errors.general).toContain('QuotaExceededError');
    expect(result.current.isSaving).toBe(false);
  });

  it('resets to factory defaults', async () => {
    const { result } = renderHook(() => useSettings());

    await act(async () => {
      result.current.updateField('profile', 'fullName', 'Customized User');
      await result.current.saveSettings({ delayMs: 0 });
    });

    act(() => {
      result.current.resetToDefaults();
    });

    expect(result.current.settings.profile.fullName).toBe(DEFAULT_SETTINGS.profile.fullName);
    expect(result.current.isDirty).toBe(false);
    expect(localStorage.getItem('flyrank_app_settings')).toBeNull();
  });
});
