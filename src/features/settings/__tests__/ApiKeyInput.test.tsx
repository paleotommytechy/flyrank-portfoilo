import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiKeyInput } from '../components/ApiKeyInput';
import { ToastProvider } from '@/components/ui/toast';

describe('ApiKeyInput Component', () => {
  it('renders input with password type by default and toggles visibility', () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <ApiKeyInput
          id="test-api-key"
          value="sk-test-secret-key-12345"
          onChange={onChange}
          providerName="OpenAI"
        />
      </ToastProvider>
    );

    const input = screen.getByPlaceholderText(/Enter API key/i) as HTMLInputElement;
    expect(input.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: /Show API key/i });
    fireEvent.click(toggleBtn);

    expect(input.type).toBe('text');
    expect(screen.getByRole('button', { name: /Hide API key/i })).toBeInTheDocument();
  });

  it('triggers test connection and shows verified status for valid key format', async () => {
    const onChange = vi.fn();
    render(
      <ToastProvider>
        <ApiKeyInput
          id="test-api-key"
          value="sk-proj-valid-length-api-key-test"
          onChange={onChange}
          providerName="OpenAI"
        />
      </ToastProvider>
    );

    const testBtn = screen.getByRole('button', { name: /Test Key/i });
    fireEvent.click(testBtn);

    expect(screen.getByText(/Testing/i)).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByText(/Verified/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });
});
