import * as React from 'react';
import { Bot, Cpu, DollarSign, HelpCircle, Layers, Server, Sliders, Sparkles, Terminal, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ApiKeyInput } from './ApiKeyInput';
import { AIProvider, AISettings, ValidationErrors } from '../types';
import { PROVIDER_MODELS } from '../utils/validation';
import { cn } from '@/lib/utils';

interface AISettingsSectionProps {
  settings: AISettings;
  onChange: (updates: Partial<AISettings>) => void;
  errors: ValidationErrors;
}

const PROVIDERS: { id: AIProvider; name: string; icon: React.ReactNode; desc: string; badge?: string }[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    icon: <Bot className="h-5 w-5 text-emerald-500" />,
    desc: 'GPT-4o & o1 reasoning models',
    badge: 'Popular',
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    icon: <Sparkles className="h-5 w-5 text-amber-500" />,
    desc: 'Claude 3.5 Sonnet & Haiku',
    badge: 'Recommended for SEO',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    icon: <Zap className="h-5 w-5 text-blue-500" />,
    desc: 'Gemini 1.5 Pro & 2.0 Flash with 2M context',
    badge: 'Large Context',
  },
  {
    id: 'ollama',
    name: 'Ollama / Local',
    icon: <Server className="h-5 w-5 text-purple-500" />,
    desc: 'Self-hosted open-weight LLMs (Llama 3.3, Mistral)',
    badge: 'Offline / Zero-Cost',
  },
];

const SYSTEM_PROMPT_PRESETS = [
  {
    label: 'SEO Rank Analyst',
    prompt: 'You are FlyRank AI, an elite SEO intelligence and search ranking analyst. Provide deeply technical, actionable, and data-driven insights on search performance, keyword clusters, and competitor rankings.',
  },
  {
    label: 'Technical Site Auditor',
    prompt: 'You are FlyRank Technical Auditor. Analyze website crawling bottlenecks, Core Web Vitals, schema markup validity, and indexability risks with strict technical precision.',
  },
  {
    label: 'Content Optimization Copilot',
    prompt: 'You are FlyRank Content Copilot. Evaluate on-page copy for search intent fulfillment, semantic keyword coverage, information gain, and natural readability.',
  },
];

export function AISettingsSection({
  settings,
  onChange,
  errors,
}: AISettingsSectionProps) {
  const currentProviderModels = PROVIDER_MODELS[settings.provider] || [];

  const handleProviderSelect = (provider: AIProvider) => {
    const defaultModelForProvider = PROVIDER_MODELS[provider]?.[0]?.id || '';
    onChange({
      provider,
      model: defaultModelForProvider,
    });
  };

  const getTemperatureDescription = (temp: number) => {
    if (temp <= 0.3) return 'Strictly deterministic & analytical (ideal for numerical ranking data)';
    if (temp <= 0.7) return 'Balanced analytical precision with natural explanations (Recommended)';
    if (temp <= 1.2) return 'Creative & generative (ideal for blog outlines and brainstorming)';
    return 'Highly stochastic / unpredictable responses';
  };

  return (
    <div className="space-y-6">
      {/* Provider & Model Selection Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Cpu className="h-5 w-5 text-primary" />
            AI & LLM Model Provider
          </CardTitle>
          <CardDescription>
            Select your inference engine and configure API credentials for AI ranking analysis.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Provider Grid */}
          <div className="space-y-2">
            <Label>Active AI Provider</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PROVIDERS.map((prov) => {
                const isSelected = settings.provider === prov.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => handleProviderSelect(prov.id)}
                    className={cn(
                      'flex flex-col items-start p-4 rounded-xl border text-left transition-all duration-150 relative cursor-pointer',
                      isSelected
                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20 shadow-sm'
                        : 'border-border bg-card hover:bg-muted/40 hover:border-muted-foreground/30'
                    )}
                  >
                    {prov.badge && (
                      <Badge
                        variant={isSelected ? 'default' : 'secondary'}
                        className="text-[10px] px-1.5 py-0.2 absolute top-2 right-2"
                      >
                        {prov.badge}
                      </Badge>
                    )}
                    <div className="p-2 rounded-lg bg-background border border-border/80 shadow-xs mb-3">
                      {prov.icon}
                    </div>
                    <div className="font-bold text-sm text-foreground">{prov.name}</div>
                    <div className="text-xs text-muted-foreground mt-1 line-clamp-2">{prov.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model Selection Dropdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="ai-model" required>
                  Model Architecture
                </Label>
                <span className="text-xs text-muted-foreground">Provider: {settings.provider}</span>
              </div>
              <Select
                value={settings.model}
                onValueChange={(model) => onChange({ model })}
              >
                <SelectTrigger id="ai-model" className="w-full">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Select model" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {currentProviderModels.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      <div className="flex items-center justify-between gap-4 w-full">
                        <div className="flex flex-col">
                          <span className="font-semibold">{m.name}</span>
                          <span className="text-xs text-muted-foreground">{m.description}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] shrink-0 font-mono">
                          {m.contextWindow}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Endpoint for Local / Ollama */}
            {settings.provider === 'ollama' ? (
              <div className="space-y-2">
                <Label htmlFor="customEndpoint">
                  Ollama Base URL
                </Label>
                <Input
                  id="customEndpoint"
                  value={settings.customEndpoint || ''}
                  onChange={(e) => onChange({ customEndpoint: e.target.value })}
                  placeholder="http://localhost:11434"
                  error={errors['ai.customEndpoint']}
                  leftIcon={<Server className="h-4 w-4" />}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="apiKey" required>
                  {settings.provider.toUpperCase()} API Key
                </Label>
                <ApiKeyInput
                  id="apiKey"
                  value={settings.apiKey}
                  onChange={(apiKey) => onChange({ apiKey })}
                  error={errors['ai.apiKey']}
                  providerName={settings.provider}
                  placeholder={`Enter your ${settings.provider} secret key...`}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Hyperparameters & Generation Config Card */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Sliders className="h-5 w-5 text-primary" />
            Hyperparameters & Inference Controls
          </CardTitle>
          <CardDescription>
            Fine-tune model temperature, token limits, and monthly spending boundaries.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Temperature Slider */}
          <div className="space-y-3 p-4 rounded-xl bg-muted/30 border border-border/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label className="mb-0 font-bold">Temperature</Label>
                <Badge variant="secondary" className="font-mono text-xs">
                  {settings.temperature.toFixed(2)}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">Range: 0.0 – 2.0</span>
            </div>

            <Slider
              value={[settings.temperature]}
              min={0}
              max={2}
              step={0.05}
              onValueChange={([val]) => onChange({ temperature: val })}
              aria-label="Model Temperature Slider"
            />

            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-primary shrink-0" />
              {getTemperatureDescription(settings.temperature)}
            </p>
          </div>

          {/* Max Tokens & Monthly Budget */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="maxTokens" required>
                  Max Output Tokens
                </Label>
                <span className="text-xs font-mono text-muted-foreground">{settings.maxTokens} tokens</span>
              </div>
              <Input
                id="maxTokens"
                type="number"
                min={256}
                max={32768}
                step={256}
                value={settings.maxTokens}
                onChange={(e) => onChange({ maxTokens: Number(e.target.value) || 0 })}
                error={errors['ai.maxTokens']}
              />
              <p className="text-xs text-muted-foreground">Limits completion length per request (256 – 32,768).</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthlyBudgetUsd">
                Monthly Spending Ceiling ($ USD)
              </Label>
              <Input
                id="monthlyBudgetUsd"
                type="number"
                min={0}
                max={5000}
                step={10}
                value={settings.monthlyBudgetUsd}
                onChange={(e) => onChange({ monthlyBudgetUsd: Number(e.target.value) || 0 })}
                error={errors['ai.monthlyBudgetUsd']}
                leftIcon={<DollarSign className="h-4 w-4" />}
              />
              <p className="text-xs text-muted-foreground">Triggers notification alerts when usage crosses 80%.</p>
            </div>
          </div>

          {/* Streaming Response Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-card">
            <div className="space-y-0.5">
              <div className="font-semibold text-sm text-foreground flex items-center gap-2">
                <Zap className="h-4 w-4 text-amber-500" />
                Real-time Token Streaming
              </div>
              <p className="text-xs text-muted-foreground">
                Stream generated AI ranking insights word-by-word via Server-Sent Events (SSE).
              </p>
            </div>
            <Switch
              checked={settings.enableStream}
              onCheckedChange={(enableStream) => onChange({ enableStream })}
              aria-label="Toggle streaming responses"
            />
          </div>
        </CardContent>
      </Card>

      {/* System Prompt & Persona Config */}
      <Card>
        <CardHeader>
          <CardTitle>
            <Terminal className="h-5 w-5 text-primary" />
            System Persona & Instructions
          </CardTitle>
          <CardDescription>
            Customize base instructions provided to the AI for ranking analysis and reporting.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground">Quick Presets:</span>
            {SYSTEM_PROMPT_PRESETS.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onChange({ systemPrompt: preset.prompt })}
                className="text-xs h-7 px-2.5"
              >
                {preset.label}
              </Button>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="systemPrompt">Global System Prompt</Label>
            <Textarea
              id="systemPrompt"
              value={settings.systemPrompt}
              onChange={(e) => onChange({ systemPrompt: e.target.value })}
              rows={4}
              placeholder="Enter instructions for how the AI should analyze search rankings..."
              className="font-mono text-xs leading-relaxed"
            />
            <div className="flex justify-between text-xs text-muted-foreground pt-1">
              <span>Variables available: &#123;domain&#125;, &#123;keyword&#125;, &#123;serp_rank&#125;</span>
              <span>{settings.systemPrompt.length} characters</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
