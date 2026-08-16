import { Building, Globe, Mail, Shield, User } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProfileSettings, ValidationErrors } from '../types';

interface ProfileSettingsSectionProps {
  settings: ProfileSettings;
  onChange: (updates: Partial<ProfileSettings>) => void;
  errors: ValidationErrors;
}

const TIMEZONES = [
  { value: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT, UTC-5)' },
  { value: 'America/Chicago', label: 'America/Chicago (CST/CDT, UTC-6)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT, UTC-8)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST, UTC+0)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (CET/CEST, UTC+1)' },
  { value: 'Europe/Berlin', label: 'Europe/Berlin (CET/CEST, UTC+1)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST, UTC+9)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (SGT, UTC+8)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT, UTC+10)' },
];

export function ProfileSettingsSection({
  settings,
  onChange,
  errors,
}: ProfileSettingsSectionProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            <User className="h-5 w-5 text-primary" />
            Personal & Organization Profile
          </CardTitle>
          <CardDescription>
            Manage your account credentials, primary workspace details, and reporting timezone.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Avatar & Header Profile Info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg bg-muted/40 border border-border/50">
            <div className="relative group">
              <img
                src={settings.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={settings.fullName || 'User Avatar'}
                className="w-16 h-16 rounded-full object-cover border-2 border-primary/40 shadow-sm"
              />
            </div>
            <div className="space-y-1 flex-1">
              <h4 className="font-semibold text-base text-foreground">{settings.fullName || 'Unnamed User'}</h4>
              <p className="text-xs text-muted-foreground">{settings.email || 'no-email@flyrank.ai'} • {settings.role || 'Member'}</p>
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
                  <Shield className="h-3 w-3" /> Enterprise Admin
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <Label htmlFor="fullName" required>
                Full Name
              </Label>
              <Input
                id="fullName"
                value={settings.fullName}
                onChange={(e) => onChange({ fullName: e.target.value })}
                error={errors['profile.fullName']}
                placeholder="e.g. Alex Morgan"
                leftIcon={<User className="h-4 w-4" />}
              />
            </div>

            {/* Email Address */}
            <div>
              <Label htmlFor="email" required>
                Work Email
              </Label>
              <Input
                id="email"
                type="email"
                value={settings.email}
                onChange={(e) => onChange({ email: e.target.value })}
                error={errors['profile.email']}
                placeholder="e.g. alex.morgan@flyrank.ai"
                leftIcon={<Mail className="h-4 w-4" />}
              />
            </div>

            {/* Organization */}
            <div>
              <Label htmlFor="organization">
                Organization / Workspace Name
              </Label>
              <Input
                id="organization"
                value={settings.organization}
                onChange={(e) => onChange({ organization: e.target.value })}
                placeholder="e.g. FlyRank Labs"
                leftIcon={<Building className="h-4 w-4" />}
              />
            </div>

            {/* Role */}
            <div>
              <Label htmlFor="role">
                Job Title / Role
              </Label>
              <Input
                id="role"
                value={settings.role}
                onChange={(e) => onChange({ role: e.target.value })}
                placeholder="e.g. Lead AI Engineer"
              />
            </div>

            {/* Avatar URL */}
            <div className="md:col-span-2">
              <Label htmlFor="avatarUrl">
                Avatar Image URL
              </Label>
              <Input
                id="avatarUrl"
                value={settings.avatarUrl}
                onChange={(e) => onChange({ avatarUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>

            {/* Timezone */}
            <div className="md:col-span-2">
              <Label htmlFor="timezone">
                Preferred Timezone (for ranking crawls and reports)
              </Label>
              <Select
                value={settings.timezone}
                onValueChange={(val) => onChange({ timezone: val })}
              >
                <SelectTrigger id="timezone" className="w-full">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Select timezone" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {TIMEZONES.map((tz) => (
                    <SelectItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Bio */}
            <div className="md:col-span-2">
              <Label htmlFor="bio">
                Team Description / Bio
              </Label>
              <Textarea
                id="bio"
                value={settings.bio}
                onChange={(e) => onChange({ bio: e.target.value })}
                placeholder="Brief description of your SEO operations and engineering domain targets..."
                rows={3}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
