import { Activity, AlertTriangle, BarChart3, CheckCircle2, Clock, Globe2, Search, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CrawlFrequency, RankingSettings, SearchEngine, ValidationErrors } from '../types';
import { cn } from '@/lib/utils';

interface RankingSettingsSectionProps {
  settings: RankingSettings;
  onChange: (updates: Partial<RankingSettings>) => void;
  errors: ValidationErrors;
}

const SEARCH_ENGINES: { id: SearchEngine; name: string; share: string }[] = [
  { id: 'google', name: 'Google Search', share: '91.8% Market Share' },
  { id: 'bing', name: 'Microsoft Bing', share: '3.4% Market Share' },
  { id: 'duckduckgo', name: 'DuckDuckGo', share: 'Privacy Focused' },
  { id: 'baidu', name: 'Baidu Search', share: 'APAC / China Target' },
];

const CRAWL_SCHEDULES: { id: CrawlFrequency; title: string; desc: string; badge?: string }[] = [
  { id: 'daily', title: 'Daily Crawl', desc: 'Runs every 24 hours at 00:00 UTC. Standard production monitoring.', badge: 'Standard' },
  { id: 'weekly', title: 'Weekly Batch', desc: 'Runs every Monday at 02:00 UTC. Budget friendly for large keyword portfolios.' },
  { id: 'realtime', title: 'Real-Time / Event Driven', desc: 'Triggered instantly on algorithm updates or manual demand.', badge: 'High Precision' },
];

const REGIONS = [
  'US - United States (Global)',
  'GB - United Kingdom',
  'CA - Canada',
  'DE - Germany (DE)',
  'FR - France (FR)',
  'AU - Australia',
  'JP - Japan (JP)',
  'SG - Singapore',
];

export function RankingSettingsSection({
  settings,
  onChange,
  errors,
}: RankingSettingsSectionProps) {
  const toggleEngine = (engine: SearchEngine) => {
    const current = settings.searchEngines;
    const exists = current.includes(engine);
    if (exists) {
      onChange({ searchEngines: current.filter((e) => e !== engine) });
    } else {
      onChange({ searchEngines: [...current, engine] });
    }
  };

  return (
    <div className="space-y-6">
      {/* Target Search Engines */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Search className="h-5 w-5 text-primary" />
            Monitored Search Engines
          </CardTitle>
          <CardDescription>
            Select search engine indices where your domain rankings and keyword positions are tracked.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SEARCH_ENGINES.map((engine) => {
              const isChecked = settings.searchEngines.includes(engine.id);
              return (
                <div
                  key={engine.id}
                  onClick={() => toggleEngine(engine.id)}
                  className={cn(
                    'flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all duration-150',
                    isChecked
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/20 shadow-xs'
                      : 'border-border bg-card hover:bg-muted/40'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-5 h-5 rounded-md border flex items-center justify-center transition-colors',
                        isChecked ? 'bg-primary border-primary text-primary-foreground' : 'border-muted-foreground/40 bg-background'
                      )}
                    >
                      {isChecked && <CheckCircle2 className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-foreground">{engine.name}</div>
                      <div className="text-xs text-muted-foreground">{engine.share}</div>
                    </div>
                  </div>
                  <Badge variant={isChecked ? 'default' : 'secondary'} className="text-[10px]">
                    {isChecked ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              );
            })}
          </div>

          {errors['ranking.searchEngines'] && (
            <p className="text-xs text-destructive font-medium">• {errors['ranking.searchEngines']}</p>
          )}

          {/* Target Region */}
          <div className="pt-2">
            <Label htmlFor="geoRegion">Target Search Geographic Region</Label>
            <Select
              value={settings.geographicRegion}
              onValueChange={(geographicRegion) => onChange({ geographicRegion })}
            >
              <SelectTrigger id="geoRegion">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Select target country" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Crawl Cadence & Automation */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Clock className="h-5 w-5 text-primary" />
            Crawl Cadence & Schedules
          </CardTitle>
          <CardDescription>
            Configure how frequently FlyRank queries SERPs and refreshes keyword index data.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CRAWL_SCHEDULES.map((sched) => {
              const isSelected = settings.crawlFrequency === sched.id;
              return (
                <button
                  key={sched.id}
                  type="button"
                  onClick={() => onChange({ crawlFrequency: sched.id })}
                  className={cn(
                    'flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-150 relative cursor-pointer',
                    isSelected
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                      : 'border-border bg-card hover:bg-muted/40'
                  )}
                >
                  {sched.badge && (
                    <Badge variant={isSelected ? 'default' : 'secondary'} className="text-[10px] absolute top-3 right-3">
                      {sched.badge}
                    </Badge>
                  )}
                  <Activity className={cn('h-5 w-5 mb-2', isSelected ? 'text-primary' : 'text-muted-foreground')} />
                  <span className="font-bold text-sm text-foreground">{sched.title}</span>
                  <span className="text-xs text-muted-foreground mt-1 leading-normal">{sched.desc}</span>
                </button>
              );
            })}
          </div>

          {/* Competitor limit & Delta threshold */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Competitors Tracked */}
            <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <Label className="mb-0 font-bold">Competitors Tracked</Label>
                </div>
                <Badge variant="secondary" className="font-mono text-xs font-bold">
                  {settings.competitorTrackingLimit} domains
                </Badge>
              </div>
              <Slider
                value={[settings.competitorTrackingLimit]}
                min={1}
                max={50}
                step={1}
                onValueChange={([val]) => onChange({ competitorTrackingLimit: val })}
                aria-label="Competitors Tracked Slider"
              />
              <p className="text-xs text-muted-foreground">
                Max competitor URLs compared in automated gap analysis.
              </p>
            </div>

            {/* Min Rank Delta Alert */}
            <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-warning" />
                  <Label className="mb-0 font-bold">Alert Trigger Threshold</Label>
                </div>
                <Badge variant="warning" className="font-mono text-xs font-bold">
                  ≥ {settings.minRankDeltaAlert} positions drop
                </Badge>
              </div>
              <Slider
                value={[settings.minRankDeltaAlert]}
                min={1}
                max={15}
                step={1}
                onValueChange={([val]) => onChange({ minRankDeltaAlert: val })}
                aria-label="Rank Delta Threshold Slider"
              />
              <p className="text-xs text-muted-foreground">
                Triggers an urgent alert if any tracked keyword drops by this amount.
              </p>
            </div>
          </div>

          {/* Automated Feature Toggles */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <div className="space-y-0.5">
                <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  Auto-Audit on Critical Drop
                </div>
                <p className="text-xs text-muted-foreground">
                  Automatically invoke AI diagnostic analysis on pages that lose over 5 ranking spots in 24h.
                </p>
              </div>
              <Switch
                checked={settings.autoAuditOnDrop}
                onCheckedChange={(autoAuditOnDrop) => onChange({ autoAuditOnDrop })}
                aria-label="Auto audit on rank drop"
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
              <div className="space-y-0.5">
                <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  SERP Feature Extraction
                </div>
                <p className="text-xs text-muted-foreground">
                  Track presence in Google AI Overviews, Featured Snippets, and Video Carousels.
                </p>
              </div>
              <Switch
                checked={settings.includeSerpFeatures}
                onCheckedChange={(includeSerpFeatures) => onChange({ includeSerpFeatures })}
                aria-label="SERP Feature Extraction"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
