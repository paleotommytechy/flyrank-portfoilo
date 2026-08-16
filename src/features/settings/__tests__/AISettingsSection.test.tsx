import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AISettingsSection } from '../components/AISettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';
import { ToastProvider } from '@/components/ui/toast';

describe('AISettingsSection Component', () => {
  it('renders all AI provider options and controls', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <AISettingsSection
          settings={DEFAULT_SETTINGS.ai}
          onChange={onChange}
          errors={{}}
        />
      </ToastProvider>
    );

    expect(screen.getByText('OpenAI')).toBeInTheDocument();
    expect(screen.getByText('Anthropic Claude')).toBeInTheDocument();
    expect(screen.getByText('Google Gemini')).toBeInTheDocument();
    expect(screen.getByText('Ollama / Local')).toBeInTheDocument();
    expect(screen.getByText(/Real-time Token Streaming/i)).toBeInTheDocument();
  });

  it('calls onChange when switching AI providers', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <AISettingsSection
          settings={DEFAULT_SETTINGS.ai}
          onChange={onChange}
          errors={{}}
        />
      </ToastProvider>
    );

    const anthropicBtn = screen.getByText('Anthropic Claude');
    fireEvent.click(anthropicBtn);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ provider: 'anthropic' })
    );
  });

  it('updates system prompt when quick presets are clicked', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <AISettingsSection
          settings={DEFAULT_SETTINGS.ai}
          onChange={onChange}
          errors={{}}
        />
      </ToastProvider>
    );

    const presetBtn = screen.getByText('Technical Site Auditor');
    fireEvent.click(presetBtn);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        systemPrompt: expect.stringContaining('Technical Auditor'),
      })
    );
  });
});
