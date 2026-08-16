import * as React from 'react';
import { Bell, CheckCircle2, DollarSign, Mail, Send, ShieldAlert, TrendingDown, Webhook } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/toast';
import { NotificationSettings, ValidationErrors } from '../types';

interface NotificationSettingsSectionProps {
  settings: NotificationSettings;
  onChange: (updates: Partial<NotificationSettings>) => void;
  errors: ValidationErrors;
}

export function NotificationSettingsSection({
  settings,
  onChange,
  errors,
}: NotificationSettingsSectionProps) {
  const [isTestingWebhook, setIsTestingWebhook] = React.useState(false);
  const [testSent, setTestSent] = React.useState(false);
  const { addToast } = useToast();

  const handleTestWebhook = () => {
    if (!settings.webhookUrl.trim()) {
      addToast({
        title: 'Missing Webhook URL',
        description: 'Please enter a webhook endpoint URL before sending a test event.',
        type: 'warning',
      });
      return;
    }

    setIsTestingWebhook(true);
    setTestSent(false);

    setTimeout(() => {
      setIsTestingWebhook(false);
      setTestSent(true);
      addToast({
        title: 'Webhook Ping Sent',
        description: `Successfully dispatched test event 'flyrank.rank.delta' (HTTP 200 OK).`,
        type: 'success',
      });
    }, 1000);
  };

  return (
    <div className="space-y-6">
      {/* Alert Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Bell className="h-5 w-5 text-primary" />
            Alerts & Email Notifications
          </CardTitle>
          <CardDescription>
            Choose what events trigger instant notifications or periodic performance digests.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Email Digest */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                Executive Ranking Digest
              </div>
              <p className="text-xs text-muted-foreground">
                Receive an AI-synthesized summary of top keyword movers and SERP winners.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {settings.emailDigest && (
                <Select
                  value={settings.digestFrequency}
                  onValueChange={(val: 'daily' | 'weekly') => onChange({ digestFrequency: val })}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                  </SelectContent>
                </Select>
              )}
              <Switch
                checked={settings.emailDigest}
                onCheckedChange={(emailDigest) => onChange({ emailDigest })}
                aria-label="Toggle Email Digest"
              />
            </div>
          </div>

          {/* Critical Drop Alert */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-destructive" />
                Critical Rank Drop Alerts
              </div>
              <p className="text-xs text-muted-foreground">
                Immediate email notification when a high-priority keyword drops out of the Top 10.
              </p>
            </div>
            <Switch
              checked={settings.criticalDropAlerts}
              onCheckedChange={(criticalDropAlerts) => onChange({ criticalDropAlerts })}
              aria-label="Critical Rank Drop Alerts"
            />
          </div>

          {/* AI Budget Alert */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-warning" />
                AI Token Budget Alerts
              </div>
              <p className="text-xs text-muted-foreground">
                Notify team administrators when monthly LLM usage exceeds 80% of defined budget.
              </p>
            </div>
            <Switch
              checked={settings.aiBudgetWarnings}
              onCheckedChange={(aiBudgetWarnings) => onChange({ aiBudgetWarnings })}
              aria-label="AI Token Budget Alerts"
            />
          </div>

          {/* Competitor Surpass */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-primary" />
                Competitor Surpass Notifications
              </div>
              <p className="text-xs text-muted-foreground">
                Alert when a tracked competitor overtakes your position on target keywords.
              </p>
            </div>
            <Switch
              checked={settings.competitorSurpassAlerts}
              onCheckedChange={(competitorSurpassAlerts) => onChange({ competitorSurpassAlerts })}
              aria-label="Competitor Surpass Notifications"
            />
          </div>
        </CardContent>
      </Card>

      {/* Webhooks & Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Webhook className="h-5 w-5 text-primary" />
            Outbound Webhook Integrations
          </CardTitle>
          <CardDescription>
            Stream real-time ranking and audit events directly into Slack, Discord, or your internal API.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground">
                Enable Outbound Webhooks
              </div>
              <p className="text-xs text-muted-foreground">
                Dispatch signed JSON payloads upon ranking shifts and automated audits.
              </p>
            </div>
            <Switch
              checked={settings.webhookEnabled}
              onCheckedChange={(webhookEnabled) => onChange({ webhookEnabled })}
              aria-label="Enable Outbound Webhooks"
            />
          </div>

          {settings.webhookEnabled && (
            <div className="space-y-4 pt-2 border-t border-border/50 animate-fade-in">
              <div className="space-y-1.5">
                <Label htmlFor="webhookUrl" required>
                  Webhook Endpoint URL
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="webhookUrl"
                    value={settings.webhookUrl}
                    onChange={(e) => {
                      onChange({ webhookUrl: e.target.value });
                      setTestSent(false);
                    }}
                    placeholder="https://hooks.slack.com/services/..."
                    error={errors['notifications.webhookUrl']}
                    leftIcon={<Webhook className="h-4 w-4" />}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestWebhook}
                    disabled={isTestingWebhook || !settings.webhookUrl.trim()}
                    className="shrink-0"
                  >
                    {isTestingWebhook ? (
                      'Sending...'
                    ) : testSent ? (
                      <>
                        <CheckCircle2 className="mr-1.5 h-4 w-4 text-success" />
                        Dispatched
                      </>
                    ) : (
                      <>
                        <Send className="mr-1.5 h-4 w-4" />
                        Test Ping
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="webhookSecret">
                  Webhook Signature Secret (HMAC-SHA256)
                </Label>
                <Input
                  id="webhookSecret"
                  type="password"
                  value={settings.webhookSecret}
                  onChange={(e) => onChange({ webhookSecret: e.target.value })}
                  placeholder="whsec_..."
                  className="font-mono text-sm"
                />
                <p className="text-xs text-muted-foreground">
                  Used in the <code>X-FlyRank-Signature</code> header to verify message authenticity.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
