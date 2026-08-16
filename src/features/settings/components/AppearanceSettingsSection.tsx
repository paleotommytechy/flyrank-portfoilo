import { Eye, Layout, Monitor, Moon, Palette, Sun, VolumeX, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AppearanceSettings, ThemeMode, UiDensity } from '../types';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

interface AppearanceSettingsSectionProps {
  settings: AppearanceSettings;
  onChange: (updates: Partial<AppearanceSettings>) => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: typeof Moon; desc: string }[] = [
  { id: 'dark', label: 'Dark Mode', icon: Moon, desc: 'High contrast dark canvas optimized for prolonged analysis' },
  { id: 'light', label: 'Light Mode', icon: Sun, desc: 'Clean, bright interface for daylight reading' },
  { id: 'system', label: 'System Default', icon: Monitor, desc: 'Sync automatically with your operating system preference' },
];

const DENSITY_OPTIONS: { id: UiDensity; label: string; desc: string }[] = [
  { id: 'compact', label: 'Compact', desc: 'Higher data density for power users' },
  { id: 'cozy', label: 'Cozy', desc: 'Balanced padding and standard line heights (Recommended)' },
  { id: 'comfortable', label: 'Comfortable', desc: 'Generous spacing and elevated touch targets' },
];

export function AppearanceSettingsSection({
  settings,
  onChange,
}: AppearanceSettingsSectionProps) {
  const { setTheme } = useTheme();

  const handleThemeChange = (newTheme: ThemeMode) => {
    onChange({ theme: newTheme });
    setTheme(newTheme);
  };

  return (
    <div className="space-y-6">
      {/* Theme Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Palette className="h-5 w-5 text-primary" />
            Theme & Color Palette
          </CardTitle>
          <CardDescription>
            Customize the visual appearance and color contrast of the FlyRank workspace.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Interface Theme</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {THEME_OPTIONS.map((themeOpt) => {
                const isSelected = settings.theme === themeOpt.id;
                const Icon = themeOpt.icon;
                return (
                  <button
                    key={themeOpt.id}
                    type="button"
                    onClick={() => handleThemeChange(themeOpt.id)}
                    className={cn(
                      'flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-150 relative cursor-pointer',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                        : 'border-border bg-card hover:bg-muted/40'
                    )}
                  >
                    <div className="p-2 rounded-lg bg-background border border-border mb-3">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="font-bold text-sm text-foreground">{themeOpt.label}</span>
                    <span className="text-xs text-muted-foreground mt-1 leading-normal">{themeOpt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* UI Density */}
          <div className="space-y-2 pt-2">
            <Label>Display Density</Label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DENSITY_OPTIONS.map((densityOpt) => {
                const isSelected = settings.density === densityOpt.id;
                return (
                  <button
                    key={densityOpt.id}
                    type="button"
                    onClick={() => onChange({ density: densityOpt.id })}
                    className={cn(
                      'flex flex-col items-start p-3.5 rounded-xl border text-left transition-all duration-150 cursor-pointer',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                        : 'border-border bg-card hover:bg-muted/40'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Layout className="h-4 w-4 text-primary" />
                      <span className="font-bold text-sm text-foreground">{densityOpt.label}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{densityOpt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Accessibility & Polish Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Eye className="h-5 w-5 text-primary" />
            Accessibility & Motion Controls
          </CardTitle>
          <CardDescription>
            Configure animations, visual contrast, and high-legibility indicators.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <VolumeX className="h-4 w-4 text-primary" />
                Reduce Motion & Disable Animations
              </div>
              <p className="text-xs text-muted-foreground">
                Minimizes UI transitions and disables particle effects on charts.
              </p>
            </div>
            <Switch
              checked={settings.reducedMotion}
              onCheckedChange={(reducedMotion) => onChange({ reducedMotion })}
              aria-label="Reduce Motion"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" />
                High Contrast Data Borders
              </div>
              <p className="text-xs text-muted-foreground">
                Enhance card and table boundary visibility for improved accessibility.
              </p>
            </div>
            <Switch
              checked={settings.highContrast}
              onCheckedChange={(highContrast) => onChange({ highContrast })}
              aria-label="High Contrast Data Borders"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                Vibrant Metric Badges
              </div>
              <p className="text-xs text-muted-foreground">
                Use distinct green/red/amber badges for positive, negative, and neutral ranking movements.
              </p>
            </div>
            <Switch
              checked={settings.coloredBadges}
              onCheckedChange={(coloredBadges) => onChange({ coloredBadges })}
              aria-label="Vibrant Metric Badges"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
