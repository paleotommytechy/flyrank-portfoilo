import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppearanceSettingsSection } from '../components/AppearanceSettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';

describe('AppearanceSettingsSection Component', () => {
  it('renders theme and density options', () => {
    const onChange = vi.fn();
    render(
      <AppearanceSettingsSection
        settings={DEFAULT_SETTINGS.appearance}
        onChange={onChange}
      />
    );

    expect(screen.getByText('Dark Mode')).toBeInTheDocument();
    expect(screen.getByText('Light Mode')).toBeInTheDocument();
    expect(screen.getByText('System Default')).toBeInTheDocument();
    expect(screen.getByText('Compact')).toBeInTheDocument();
    expect(screen.getByText('Cozy')).toBeInTheDocument();
    expect(screen.getByText('Comfortable')).toBeInTheDocument();
  });

  it('triggers onChange when switching themes', () => {
    const onChange = vi.fn();
    render(
      <AppearanceSettingsSection
        settings={DEFAULT_SETTINGS.appearance}
        onChange={onChange}
      />
    );

    const lightBtn = screen.getByText('Light Mode');
    fireEvent.click(lightBtn);

    expect(onChange).toHaveBeenCalledWith({ theme: 'light' });
  });

  it('toggles accessibility switches', () => {
    const onChange = vi.fn();
    render(
      <AppearanceSettingsSection
        settings={DEFAULT_SETTINGS.appearance}
        onChange={onChange}
      />
    );

    const reducedMotionSwitch = screen.getByLabelText(/Reduce Motion/i);
    fireEvent.click(reducedMotionSwitch);

    expect(onChange).toHaveBeenCalledWith({ reducedMotion: true });
  });
});
