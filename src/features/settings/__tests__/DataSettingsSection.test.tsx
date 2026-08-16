import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DataSettingsSection } from '../components/DataSettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';
import { ToastProvider } from '@/components/ui/toast';

describe('DataSettingsSection Component', () => {
  it('renders backup export and restore actions', () => {
    const onExport = vi.fn();
    const onImport = vi.fn();
    const onReset = vi.fn();

    render(
      <ToastProvider>
        <DataSettingsSection
          settings={DEFAULT_SETTINGS}
          onExport={onExport}
          onImport={onImport}
          onResetToDefaults={onReset}
        />
      </ToastProvider>
    );

    expect(screen.getByText(/Backup & Export Settings/i)).toBeInTheDocument();
    expect(screen.getByText(/Import Configuration Profile/i)).toBeInTheDocument();
    expect(screen.getByText(/Maintenance & Danger Zone/i)).toBeInTheDocument();
  });

  it('triggers export callback when download is clicked', () => {
    const onExport = vi.fn();
    render(
      <ToastProvider>
        <DataSettingsSection
          settings={DEFAULT_SETTINGS}
          onExport={onExport}
          onImport={vi.fn()}
          onResetToDefaults={vi.fn()}
        />
      </ToastProvider>
    );

    const exportBtn = screen.getByRole('button', { name: /Download JSON/i });
    fireEvent.click(exportBtn);

    expect(onExport).toHaveBeenCalled();
  });

  it('opens confirmation modal before factory reset', () => {
    const onReset = vi.fn();
    render(
      <ToastProvider>
        <DataSettingsSection
          settings={DEFAULT_SETTINGS}
          onExport={vi.fn()}
          onImport={vi.fn()}
          onResetToDefaults={onReset}
        />
      </ToastProvider>
    );

    const resetBtn = screen.getByRole('button', { name: /Reset Defaults/i });
    fireEvent.click(resetBtn);

    expect(screen.getByText(/Confirm Factory Reset/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Yes, Reset Everything/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, Reset Everything/i }));
    expect(onReset).toHaveBeenCalled();
  });
});
