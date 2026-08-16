import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppSettings, SaveResult, ValidationErrors } from '../types';
import { DEFAULT_SETTINGS, exportSettingsAsJson, validateSettings } from '../utils/validation';

const SETTINGS_STORAGE_KEY = 'flyrank_app_settings';

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return {
            ...DEFAULT_SETTINGS,
            ...parsed,
            profile: { ...DEFAULT_SETTINGS.profile, ...parsed.profile },
            ai: { ...DEFAULT_SETTINGS.ai, ...parsed.ai },
            ranking: { ...DEFAULT_SETTINGS.ranking, ...parsed.ranking },
            notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.notifications },
            appearance: { ...DEFAULT_SETTINGS.appearance, ...parsed.appearance },
          };
        }
      } catch (e) {
        console.error('Failed to load settings from localStorage:', e);
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [initialSettings, setInitialSettings] = useState<AppSettings>(settings);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);

  // Sync state when loaded
  useEffect(() => {
    setInitialSettings(settings);
  }, []); // Run on initial mount

  const isDirty = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(initialSettings);
  }, [settings, initialSettings]);

  const updateSetting = useCallback(<K extends keyof AppSettings>(
    section: K,
    updates: Partial<AppSettings[K]>
  ) => {
    setSettings((prev) => {
      const currentSection = prev[section];
      if (typeof currentSection === 'object' && currentSection !== null) {
        return {
          ...prev,
          [section]: {
            ...currentSection,
            ...updates,
          },
        };
      }
      return {
        ...prev,
        [section]: updates,
      };
    });

    // Clear related validation error when field is updated
    setErrors((prevErrors) => {
      const newErrors = { ...prevErrors };
      Object.keys(updates).forEach((field) => {
        delete newErrors[`${section}.${field}`];
      });
      return newErrors;
    });
  }, []);

  const updateField = useCallback(<K extends keyof AppSettings, F extends keyof AppSettings[K]>(
    section: K,
    field: F,
    value: AppSettings[K][F]
  ) => {
    setSettings((prev) => {
      const sectionValue = prev[section];
      if (typeof sectionValue === 'object' && sectionValue !== null) {
        return {
          ...prev,
          [section]: {
            ...sectionValue,
            [field]: value,
          },
        };
      }
      return prev;
    });

    setErrors((prevErrors) => {
      const key = `${section}.${String(field)}`;
      if (prevErrors[key]) {
        const updated = { ...prevErrors };
        delete updated[key];
        return updated;
      }
      return prevErrors;
    });
  }, []);

  const saveSettings = useCallback(
    async (options?: { delayMs?: number }): Promise<SaveResult> => {
      // Prevent accidental duplicate submissions synchronously
      if (isSavingRef.current || isSaving) {
        return { success: false, error: 'Save operation already in progress.' };
      }

      const validationErrors = validateSettings(settings);
      if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return { success: false, errors: validationErrors };
      }

      isSavingRef.current = true;
      setIsSaving(true);

      try {
        const delay = options?.delayMs ?? 250;
        if (delay > 0) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }

        const updatedWithTimestamp: AppSettings = {
          ...settings,
          lastUpdated: new Date().toISOString(),
        };

        if (typeof window !== 'undefined') {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedWithTimestamp));
        }

        setSettings(updatedWithTimestamp);
        setInitialSettings(updatedWithTimestamp);
        setErrors({});
        return { success: true };
      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : 'Failed to write settings to local storage.';
        console.error('Failed to save settings:', e);
        const errObj = { general: errorMessage };
        setErrors(errObj);
        return {
          success: false,
          error: errorMessage,
          errors: errObj,
        };
      } finally {
        isSavingRef.current = false;
        setIsSaving(false);
      }
    },
    [settings, isSaving]
  );

  const discardChanges = useCallback(() => {
    setSettings(initialSettings);
    setErrors({});
  }, [initialSettings]);

  const resetToDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setInitialSettings(DEFAULT_SETTINGS);
    setErrors({});
    if (typeof window !== 'undefined') {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    }
  }, []);

  const importSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    setInitialSettings(newSettings);
    setErrors({});
    if (typeof window !== 'undefined') {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(newSettings));
    }
  }, []);

  const exportSettings = useCallback(() => {
    exportSettingsAsJson(settings);
  }, [settings]);

  return {
    settings,
    isDirty,
    isSaving,
    errors,
    updateSetting,
    updateField,
    saveSettings,
    discardChanges,
    resetToDefaults,
    importSettings,
    exportSettings,
  };
}
