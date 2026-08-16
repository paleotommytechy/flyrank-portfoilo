import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileSettingsSection } from '../components/ProfileSettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';

describe('ProfileSettingsSection Component', () => {
  it('renders all profile fields with values and labels', () => {
    const onChange = vi.fn();
    render(
      <ProfileSettingsSection
        settings={DEFAULT_SETTINGS.profile}
        onChange={onChange}
        errors={{}}
      />
    );

    expect(screen.getByLabelText(/Full Name/i)).toHaveValue(DEFAULT_SETTINGS.profile.fullName);
    expect(screen.getByLabelText(/Work Email/i)).toHaveValue(DEFAULT_SETTINGS.profile.email);
    expect(screen.getByLabelText(/Organization/i)).toHaveValue(DEFAULT_SETTINGS.profile.organization);
    expect(screen.getByLabelText(/Job Title/i)).toHaveValue(DEFAULT_SETTINGS.profile.role);
    expect(screen.getByLabelText(/Avatar Image URL/i)).toHaveValue(DEFAULT_SETTINGS.profile.avatarUrl);
    expect(screen.getByLabelText(/Team Description/i)).toHaveValue(DEFAULT_SETTINGS.profile.bio);
  });

  it('triggers onChange when inputs are updated', () => {
    const onChange = vi.fn();
    render(
      <ProfileSettingsSection
        settings={DEFAULT_SETTINGS.profile}
        onChange={onChange}
        errors={{}}
      />
    );

    const nameInput = screen.getByLabelText(/Full Name/i);
    fireEvent.change(nameInput, { target: { value: 'Morgan Freeman' } });

    expect(onChange).toHaveBeenCalledWith({ fullName: 'Morgan Freeman' });
  });

  it('displays field validation errors', () => {
    render(
      <ProfileSettingsSection
        settings={{ ...DEFAULT_SETTINGS.profile, fullName: '' }}
        onChange={vi.fn()}
        errors={{ 'profile.fullName': 'Full name is required' }}
      />
    );

    expect(screen.getByText(/Full name is required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Full Name/i)).toHaveAttribute('aria-invalid', 'true');
  });
});
