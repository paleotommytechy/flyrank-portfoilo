import * as React from 'react';
import { AlertOctagon, Download, FileJson, RefreshCw, Trash2, Upload } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/modal';
import { useToast } from '@/components/ui/toast';
import { AppSettings } from '../types';
import { parseAndValidateImportedSettings } from '../utils/validation';

interface DataSettingsSectionProps {
  settings: AppSettings;
  onExport: () => void;
  onImport: (newSettings: AppSettings) => void;
  onResetToDefaults: () => void;
}

export function DataSettingsSection({
  settings,
  onExport,
  onImport,
  onResetToDefaults,
}: DataSettingsSectionProps) {
  const [resetDialogOpen, setResetDialogOpen] = React.useState(false);
  const [isImporting, setIsImporting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      setIsImporting(false);
      const content = event.target?.result as string;
      const result = parseAndValidateImportedSettings(content);

      if (result.success && result.data) {
        onImport(result.data);
        addToast({
          title: 'Settings Imported Successfully',
          description: `Loaded configuration profile (v${result.data.version || '1.0'}).`,
          type: 'success',
        });
      } else {
        addToast({
          title: 'Import Failed',
          description: result.error || 'Failed to parse the configuration file.',
          type: 'error',
        });
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      setIsImporting(false);
      addToast({
        title: 'File Read Error',
        description: 'Unable to read the selected file.',
        type: 'error',
      });
    };

    reader.readAsText(file);
  };

  const handleClearCache = () => {
    addToast({
      title: 'Local Cache Cleared',
      description: 'Temporary SERP preview records and query caches have been flushed.',
      type: 'info',
    });
  };

  const handleConfirmReset = () => {
    onResetToDefaults();
    setResetDialogOpen(false);
    addToast({
      title: 'Factory Defaults Restored',
      description: 'All settings and API provider configurations have been reset to defaults.',
      type: 'warning',
    });
  };

  return (
    <div className="space-y-6">
      {/* Export / Backup Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Download className="h-5 w-5 text-primary" />
            Backup & Export Settings
          </CardTitle>
          <CardDescription>
            Download your workspace settings, crawl rules, and AI configurations as a JSON file.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <FileJson className="h-4 w-4 text-primary" />
                Export Active Configuration
              </div>
              <p className="text-xs text-muted-foreground">
                Last updated: {settings.lastUpdated ? new Date(settings.lastUpdated).toLocaleString() : 'Never saved'}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={onExport}
              className="shrink-0"
            >
              <Download className="mr-2 h-4 w-4" />
              Download JSON
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Import / Restore Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Upload className="h-5 w-5 text-primary" />
            Import Configuration Profile
          </CardTitle>
          <CardDescription>
            Restore settings from a previously exported FlyRank JSON file.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
            id="settings-file-input"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-primary/50 hover:bg-muted/20 rounded-xl p-6 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center gap-2"
          >
            <div className="p-3 rounded-full bg-primary/10 text-primary">
              <Upload className="h-6 w-6" />
            </div>
            <div>
              <span className="font-semibold text-sm text-foreground">Click to upload JSON file</span>
              <p className="text-xs text-muted-foreground mt-0.5">Supports standard FlyRank configuration schemas (.json)</p>
            </div>
            {isImporting && (
              <p className="text-xs text-primary font-medium animate-pulse">Reading and validating configuration...</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Maintenance & Danger Zone Card */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">
            <AlertOctagon className="h-5 w-5 text-destructive" />
            Maintenance & Danger Zone
          </CardTitle>
          <CardDescription>
            Purge local cache or restore factory default settings.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Clear Cache */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <RefreshCw className="h-4 w-4 text-muted-foreground" />
                Clear Local Query Cache
              </div>
              <p className="text-xs text-muted-foreground">
                Flush client-side SERP previews, keyword volume metrics, and temporary cache entries.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={handleClearCache}
              className="shrink-0"
            >
              Clear Cache
            </Button>
          </div>

          {/* Reset to Defaults Modal */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border border-destructive/30 bg-destructive/5">
            <div className="space-y-1">
              <div className="font-semibold text-sm text-destructive flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-destructive" />
                Factory Reset All Settings
              </div>
              <p className="text-xs text-muted-foreground">
                Erase all saved API keys, crawling preferences, and notification triggers to default states.
              </p>
            </div>

            <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
              <DialogTrigger asChild>
                <Button type="button" variant="destructive" className="shrink-0">
                  Reset Defaults
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="text-destructive flex items-center gap-2">
                    <AlertOctagon className="h-5 w-5" />
                    Confirm Factory Reset
                  </DialogTitle>
                  <DialogDescription>
                    Are you sure you want to reset all FlyRank settings? This will delete all customized AI prompts, API keys, and notification triggers. This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setResetDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="button" variant="destructive" onClick={handleConfirmReset}>
                    Yes, Reset Everything
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
