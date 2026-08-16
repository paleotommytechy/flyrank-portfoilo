import * as React from 'react';
import {
  Activity,
  AlertCircle,
  Bell,
  Bot,
  Database,
  Palette,
  RotateCcw,
  Save,
  Sliders,
  User,
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { useSettings } from '../hooks/useSettings';
import { SettingsTabId } from '../types';
import { ProfileSettingsSection } from './ProfileSettingsSection';
import { AISettingsSection } from './AISettingsSection';
import { RankingSettingsSection } from './RankingSettingsSection';
import { NotificationSettingsSection } from './NotificationSettingsSection';
import { AppearanceSettingsSection } from './AppearanceSettingsSection';
import { DataSettingsSection } from './DataSettingsSection';
import { cn } from '@/lib/utils';

export function SettingsLayout() {
  const {
    settings,
    isDirty,
    isSaving,
    errors,
    updateSetting,
    saveSettings,
    discardChanges,
    resetToDefaults,
    importSettings,
    exportSettings,
  } = useSettings();

  const [activeTab, setActiveTab] = React.useState<SettingsTabId>('ai');
  const { addToast } = useToast();

  const handleSave = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (isSaving) return;

    const res = await saveSettings();
    if (res.success) {
      addToast({
        title: 'Settings Saved',
        description: 'All configuration preferences have been securely saved and applied.',
        type: 'success',
      });
    } else {
      const isGeneralError = res.error || res.errors?.general;
      addToast({
        title: isGeneralError ? 'Save Failed' : 'Validation Error',
        description: isGeneralError
          ? res.error || res.errors?.general || 'Failed to save settings. Please try again.'
          : 'Please correct the highlighted fields before saving.',
        type: 'error',
      });
    }
  };

  const handleDiscard = () => {
    discardChanges();
    addToast({
      title: 'Changes Discarded',
      description: 'Reverted all unsaved modifications.',
      type: 'info',
    });
  };

  const tabItems: { id: SettingsTabId; label: string; icon: typeof Bot; count?: string; errorKeyPrefix?: string }[] = [
    { id: 'ai', label: 'AI & Inference', icon: Bot, count: settings.ai.model, errorKeyPrefix: 'ai' },
    { id: 'ranking', label: 'Rankings & SERPs', icon: Activity, count: `${settings.ranking.searchEngines.length} engines`, errorKeyPrefix: 'ranking' },
    { id: 'profile', label: 'Profile & Org', icon: User, errorKeyPrefix: 'profile' },
    { id: 'notifications', label: 'Alerts & Webhooks', icon: Bell, errorKeyPrefix: 'notifications' },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'data', label: 'Data & Backup', icon: Database },
  ];

  const hasSectionError = (prefix?: string) => {
    if (!prefix) return false;
    return Object.keys(errors).some((key) => key.startsWith(prefix));
  };

  return (
    <form
      onSubmit={handleSave}
      noValidate
      className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32"
    >
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
              <Sliders className="h-7 w-7 text-primary" />
              Workspace Settings
            </h1>
            <Badge variant="outline" className="text-xs">
              FlyRank v{settings.version}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            Configure AI model inference, search engine crawlers, notification webhooks, and interface preferences.
            {settings.lastUpdated && (
              <span className="ml-2 text-xs opacity-75 font-mono">
                (Saved: {new Date(settings.lastUpdated).toLocaleTimeString()})
              </span>
            )}
          </p>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          {isDirty && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDiscard}
              disabled={isSaving}
              className="text-xs"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Discard
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            isLoading={isSaving}
            disabled={!isDirty || isSaving}
            className={cn('text-xs', isDirty ? 'shadow-md shadow-primary/25' : '')}
            aria-label="Save Changes"
          >
            <Save className="mr-1.5 h-3.5 w-3.5" />
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Global Validation Alert Banner */}
      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 p-4 rounded-xl border border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-3 animate-fade-in"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <h4 className="font-bold">
              {errors.general ? 'Save Error' : 'Form Validation Issues'}
            </h4>
            <ul className="list-disc list-inside text-xs space-y-0.5 opacity-90">
              {Object.entries(errors).map(([key, msg]) => (
                <li key={key} data-testid={`validation-error-${key}`}>
                  {msg}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Tabs Layout */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as SettingsTabId)}
        className="mt-6 space-y-6"
      >
        {/* Navigation Tabs List */}
        <div className="overflow-x-auto pb-1 scrollbar-none">
          <TabsList className="flex w-max min-w-full justify-start h-auto p-1.5 gap-1.5 bg-card/60 backdrop-blur border border-border rounded-xl">
            {tabItems.map((tab) => {
              const Icon = tab.icon;
              const hasError = hasSectionError(tab.errorKeyPrefix);
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2 py-2.5 px-3.5 rounded-lg text-xs font-semibold relative"
                >
                  <Icon className={cn('h-4 w-4', hasError ? 'text-destructive' : 'text-primary')} />
                  <span>{tab.label}</span>
                  {tab.count && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-mono font-normal">
                      {tab.count}
                    </Badge>
                  )}
                  {hasError && (
                    <span className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                  )}
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

        {/* Tab 1: AI & Inference */}
        <TabsContent value="ai" className="space-y-6">
          <AISettingsSection
            settings={settings.ai}
            onChange={(updates) => updateSetting('ai', updates)}
            errors={errors}
          />
        </TabsContent>

        {/* Tab 2: Rankings & SERPs */}
        <TabsContent value="ranking" className="space-y-6">
          <RankingSettingsSection
            settings={settings.ranking}
            onChange={(updates) => updateSetting('ranking', updates)}
            errors={errors}
          />
        </TabsContent>

        {/* Tab 3: Profile & Org */}
        <TabsContent value="profile" className="space-y-6">
          <ProfileSettingsSection
            settings={settings.profile}
            onChange={(updates) => updateSetting('profile', updates)}
            errors={errors}
          />
        </TabsContent>

        {/* Tab 4: Alerts & Webhooks */}
        <TabsContent value="notifications" className="space-y-6">
          <NotificationSettingsSection
            settings={settings.notifications}
            onChange={(updates) => updateSetting('notifications', updates)}
            errors={errors}
          />
        </TabsContent>

        {/* Tab 5: Appearance */}
        <TabsContent value="appearance" className="space-y-6">
          <AppearanceSettingsSection
            settings={settings.appearance}
            onChange={(updates) => updateSetting('appearance', updates)}
          />
        </TabsContent>

        {/* Tab 6: Data & Backup */}
        <TabsContent value="data" className="space-y-6">
          <DataSettingsSection
            settings={settings}
            onExport={exportSettings}
            onImport={importSettings}
            onResetToDefaults={resetToDefaults}
          />
        </TabsContent>
      </Tabs>

      {/* Floating / Sticky Save Bar on Dirty State */}
      {isDirty && (
        <div className="fixed bottom-6 inset-x-0 z-40 max-w-3xl mx-auto px-4 pointer-events-none animate-fade-in">
          <div className="pointer-events-auto flex items-center justify-between p-4 rounded-2xl bg-card/95 border border-primary/40 shadow-2xl backdrop-blur-md ring-1 ring-primary/20">
            <div className="flex items-center gap-3">
              <span className="flex h-3 w-3 rounded-full bg-amber-500 animate-ping shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-bold text-foreground">Unsaved Changes Detected</span>
                <span className="text-xs text-muted-foreground">You have pending modifications that need saving.</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDiscard}
                disabled={isSaving}
                className="text-xs"
              >
                Discard
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSaving}
                disabled={isSaving}
                className="text-xs shadow-md shadow-primary/25"
                aria-label="Save pending changes"
              >
                <Save className="mr-1.5 h-3.5 w-3.5" />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
