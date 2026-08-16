import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RankingSettingsSection } from '../components/RankingSettingsSection';
import { DEFAULT_SETTINGS } from '../utils/validation';

describe('RankingSettingsSection Component', () => {
  it('renders search engines and crawl schedules', () => {
    const onChange = vi.fn();
    render(
      <RankingSettingsSection
        settings={DEFAULT_SETTINGS.ranking}
        onChange={onChange}
        errors={{}}
      />
    );

    expect(screen.getByText('Google Search')).toBeInTheDocument();
    expect(screen.getByText('Microsoft Bing')).toBeInTheDocument();
    expect(screen.getByText('DuckDuckGo')).toBeInTheDocument();
    expect(screen.getByText('Baidu Search')).toBeInTheDocument();
    expect(screen.getByText('Daily Crawl')).toBeInTheDocument();
  });

  it('toggles search engine selection', () => {
    const onChange = vi.fn();
    render(
      <RankingSettingsSection
        settings={DEFAULT_SETTINGS.ranking}
        onChange={onChange}
        errors={{}}
      />
    );

    // Click DuckDuckGo to enable
    const ddgItem = screen.getByText('DuckDuckGo');
    fireEvent.click(ddgItem);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        searchEngines: ['google', 'bing', 'duckduckgo'],
      })
    );
  });

  it('updates crawl frequency when selecting schedule cards', () => {
    const onChange = vi.fn();
    render(
      <RankingSettingsSection
        settings={DEFAULT_SETTINGS.ranking}
        onChange={onChange}
        errors={{}}
      />
    );

    const realtimeCard = screen.getByText('Real-Time / Event Driven');
    fireEvent.click(realtimeCard);

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ crawlFrequency: 'realtime' })
    );
  });
});
