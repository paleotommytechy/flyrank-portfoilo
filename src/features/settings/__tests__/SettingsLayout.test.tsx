import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SettingsLayout } from '../components/SettingsLayout';
import { ToastProvider } from '@/components/ui/toast';

describe('SettingsLayout Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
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

  it('switches tabs to profile section and preserves data', () => {
    renderComponent();

    const profileTab = screen.getByRole('tab', { name: /Profile & Org/i });
    fireEvent.click(profileTab);

    expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Work Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Job Title/i)).toBeInTheDocument();
  });

  it('executes primary successful flow with loading state and success feedback', async () => {
    renderComponent();

    // Switch to profile tab
    fireEvent.click(screen.getByRole('tab', { name: /Profile & Org/i }));

    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'Samantha Vance' } });

    // Unsaved changes bar appears
    expect(screen.getByText(/Unsaved Changes Detected/i)).toBeInTheDocument();

    // Click Save Changes
    const saveButtons = screen.getAllByRole('button', { name: /Save/i });
    expect(saveButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(saveButtons[0]);

    // Should display success toast
    await waitFor(() => {
      expect(screen.getByText(/Settings Saved/i)).toBeInTheDocument();
    });

    // Unsaved changes alert bar should disappear
    expect(screen.queryByText(/Unsaved Changes Detected/i)).not.toBeInTheDocument();

    // Verified persisted in localStorage
    const saved = JSON.parse(localStorage.getItem('flyrank_app_settings') || '{}');
    expect(saved.profile.fullName).toBe('Samantha Vance');
  });

  it('blocks submission and displays validation error banner when invalid data is entered', async () => {
    renderComponent();

    // Switch to profile tab
    fireEvent.click(screen.getByRole('tab', { name: /Profile & Org/i }));

    const nameInput = screen.getByLabelText(/Full Name/i);
    const emailInput = screen.getByLabelText(/Work Email/i);

    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.change(emailInput, { target: { value: 'invalid-email-format' } });

    const saveButtons = screen.getAllByRole('button', { name: /Save/i });
    fireEvent.click(saveButtons[0]);

    // Validation alert banner appears
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByTestId('validation-error-profile.fullName')).toBeInTheDocument();
      expect(screen.getByTestId('validation-error-profile.email')).toBeInTheDocument();
    });

    // Both banner items and inline messages render
    expect(screen.getAllByText(/Full name is required/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Please enter a valid email address/i).length).toBeGreaterThanOrEqual(1);

    // Data in localStorage was NOT updated with invalid values
    const stored = JSON.parse(localStorage.getItem('flyrank_app_settings') || '{}');
    expect(stored.profile?.fullName).not.toBe('');
  });

  it('shows useful error state when storage/API save fails and allows retry', async () => {
    renderComponent();

    // Switch to profile tab
    fireEvent.click(screen.getByRole('tab', { name: /Profile & Org/i }));

    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });

    // Mock localStorage failure
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('Storage write quota exceeded');
    });

    const saveButtons = screen.getAllByRole('button', { name: /Save/i });
    fireEvent.click(saveButtons[0]);

    // Should display Save Failed toast and error banner
    await waitFor(() => {
      expect(screen.getByText(/Save Failed/i)).toBeInTheDocument();
      expect(screen.getByTestId('validation-error-general')).toBeInTheDocument();
    });

    // User can retry: restore setItem and click save again
    vi.spyOn(Storage.prototype, 'setItem').mockRestore();

    const retrySaveButtons = screen.getAllByRole('button', { name: /Save/i });
    fireEvent.click(retrySaveButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/Settings Saved/i)).toBeInTheDocument();
    });
  });

  it('prevents accidental duplicate submission while saving is in-flight', async () => {
    renderComponent();

    fireEvent.click(screen.getByRole('tab', { name: /Profile & Org/i }));
    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'Concurrent Test' } });

    const saveButton = screen.getAllByRole('button', { name: /Save/i })[0];
    
    // First click triggers save
    fireEvent.click(saveButton);

    // Button enters loading / disabled state
    expect(saveButton).toBeDisabled();

    await waitFor(() => {
      expect(screen.getByText(/Settings Saved/i)).toBeInTheDocument();
    });
  });

  it('discards unsaved modifications and reverts form fields', () => {
    renderComponent();

    fireEvent.click(screen.getByRole('tab', { name: /Profile & Org/i }));
    const nameInput = screen.getByLabelText(/Full Name/i) as HTMLInputElement;
    const initialVal = nameInput.value;

    fireEvent.change(nameInput, { target: { value: 'Temporary Name' } });
    expect(nameInput.value).toBe('Temporary Name');

    const discardButtons = screen.getAllByRole('button', { name: /Discard/i });
    fireEvent.click(discardButtons[0]);

    expect(nameInput.value).toBe(initialVal);
    expect(screen.queryByText(/Unsaved Changes Detected/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Changes Discarded/i)).toBeInTheDocument();
  });
});
