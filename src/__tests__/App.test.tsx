import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';

describe('ClearTop3 App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('runs Try Demo, checks off a task, starts focus timer, and persists across reload', () => {
    const { unmount } = render(<App />);

    // Empty state renders Try Demo
    const demoBtn = screen.getByRole('button', { name: /try demo/i });
    fireEvent.click(demoBtn);

    // Top 3, Quick Wins, Parking Lot appear
    expect(screen.getByText(/top 3 today/i)).toBeInTheDocument();
    expect(screen.getByText(/quick wins/i)).toBeInTheDocument();
    expect(screen.getByText(/parking lot/i)).toBeInTheDocument();

    // Check off first Top 3 task
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBeGreaterThanOrEqual(3);
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true');

    // Start 25-min focus timer on second task
    const timerButtons = screen.getAllByRole('button', { name: /start 25m focus timer/i });
    fireEvent.click(timerButtons[0]);
    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();

    // Unmount and remount to verify localStorage persistence
    unmount();
    render(<App />);
    const reloadedCheckboxes = screen.getAllByRole('checkbox');
    expect(reloadedCheckboxes[0]).toHaveAttribute('aria-checked', 'true');
  });

  it('switches language to Turkish and runs Turkish demo', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^tr$/i }));
    const trDemoBtn = screen.getByRole('button', { name: /demoyu dene/i });
    fireEvent.click(trDemoBtn);

    expect(screen.getByRole('heading', { name: 'Bugünün İlk 3’ü' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hızlı Kazanımlar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Park Alanı' })).toBeInTheDocument();
  });
});
