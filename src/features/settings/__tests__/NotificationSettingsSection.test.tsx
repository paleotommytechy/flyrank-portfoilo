import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NotificationSettingsSection } from '../components/NotificationSettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';
import { ToastProvider } from '@/components/ui/toast';

describe('NotificationSettingsSection Component', () => {
  it('renders alerts and notification switches', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <NotificationSettingsSection
          settings={DEFAULT_SETTINGS.notifications}
          onChange={onChange}
          errors={{}}
        />
      </ToastProvider>
    );

    expect(screen.getByText(/Executive Ranking Digest/i)).toBeInTheDocument();
    expect(screen.getByText(/Critical Rank Drop Alerts/i)).toBeInTheDocument();
    expect(screen.getByText(/AI Token Budget Alerts/i)).toBeInTheDocument();
    expect(screen.getByText(/Competitor Surpass Notifications/i)).toBeInTheDocument();
    expect(screen.getByText(/Enable Outbound Webhooks/i)).toBeInTheDocument();
  });

  it('reveals webhook configuration fields when webhook is enabled', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <NotificationSettingsSection
          settings={{
            ...DEFAULT_SETTINGS.notifications,
            webhookEnabled: true,
            webhookUrl: 'https://hooks.slack.com/services/test',
          }}
          onChange={onChange}
          errors={{}}
        />
      </ToastProvider>
    );

    expect(screen.getByLabelText(/Webhook Endpoint URL/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Webhook Signature Secret/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Test Ping/i })).toBeInTheDocument();
  });

  it('displays webhook URL validation error when invalid', () => {
    render(
      <ToastProvider>
        <NotificationSettingsSection
          settings={{
            ...DEFAULT_SETTINGS.notifications,
            webhookEnabled: true,
            webhookUrl: '',
          }}
          onChange={vi.fn()}
          errors={{ 'notifications.webhookUrl': 'Webhook URL is required when webhooks are enabled' }}
        />
      </ToastProvider>
    );

    expect(screen.getByText(/Webhook URL is required when webhooks are enabled/i)).toBeInTheDocument();
  });
});
