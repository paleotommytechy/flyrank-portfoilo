import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsLayout } from '../components/SettingsLayout';
import { ToastProvider } from '@/components/ui/toast';

describe('SettingsLayout Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const renderComponent = () =>
    render(
      <ToastProvider>
        <SettingsLayout />
      </ToastProvider>
    );

  it('renders header, tabs, and default AI section', () => {
    renderComponent();

    expect(screen.getByText(/Workspace Settings/i)).toBeInTheDocument();
    expect(screen.getByText(/AI & Inference/i)).toBeInTheDocument();
    expect(screen.getByText(/Rankings & SERPs/i)).toBeInTheDocument();
    expect(screen.getByText(/Profile & Org/i)).toBeInTheDocument();
    expect(screen.getByText(/Alerts & Webhooks/i)).toBeInTheDocument();
    expect(screen.getByText(/Appearance/i)).toBeInTheDocument();
    expect(screen.getByText(/Data & Backup/i)).toBeInTheDocument();

    // AI section contents
    expect(screen.getByText(/Active AI Provider/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Max Output Tokens/i)).toBeInTheDocument();
  });

  it('shows unsaved changes floating bar when settings are modified', () => {
    renderComponent();

    const maxTokensInput = screen.getByLabelText(/Max Output Tokens/i);
    fireEvent.change(maxTokensInput, { target: { value: '8192' } });

    expect(screen.getByText(/Unsaved Changes Detected/i)).toBeInTheDocument();
  });

  it('switches tabs to profile section', () => {
    renderComponent();

    const profileTab = screen.getByRole('tab', { name: /Profile & Org/i });
    fireEvent.click(profileTab);

    expect(screen.getByLabelText(/Job Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Avatar Image URL/i)).toBeInTheDocument();
  });
});
