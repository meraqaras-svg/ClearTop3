import { beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { App } from '../App';

describe('ClearTop3 Mobile App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('runs Demo, checks off Top 3, opens Focus Timer sheet, promotes from Parking Lot, and persists across reload', () => {
    const { unmount } = render(<App />);

    // Tap Demo in thumb zone / empty state
    const demoButtons = screen.getAllByRole('button', { name: /^demo$/i });
    fireEvent.click(demoButtons[0]);

    // Top 3 rendered, Quick Wins collapsible row & Parking Lot pill visible
    expect(screen.getByRole('heading', { name: /top 3/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /quick wins/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /parking lot/i })).toBeInTheDocument();

    // Check off first Top 3 item
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(3);
    fireEvent.click(checkboxes[0]);
    expect(checkboxes[0]).toHaveAttribute('aria-checked', 'true');

    // Open expanded 25-min Focus Timer bottom sheet
    const focusBtns = screen.getAllByRole('button', { name: /focus 25m/i });
    fireEvent.click(focusBtns[0]);
    expect(screen.getByRole('timer')).toBeInTheDocument();
    expect(screen.getByText('25:00')).toBeInTheDocument();

    // Close focus sheet
    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    // Open Parking Lot bottom sheet and promote an item to Top 3 (enforces max 3 via swap)
    fireEvent.click(screen.getByRole('button', { name: /parking lot/i }));
    const promoteButtons = screen.getAllByRole('button', { name: /move to top 3/i });
    fireEvent.click(promoteButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    expect(screen.getAllByRole('checkbox')).toHaveLength(3);

    // Unmount and remount to verify localStorage persistence
    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: /top 3/i })).toBeInTheDocument();
  });

  it('switches to Turkish in Settings Sheet and erases all data via Delete All My Data', () => {
    render(<App />);

    // Open Settings sheet
    fireEvent.click(screen.getByRole('button', { name: /settings/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Türkçe' }));
    fireEvent.click(screen.getByRole('button', { name: /kapat/i }));

    // Run Turkish demo
    const trDemos = screen.getAllByRole('button', { name: /^demo$/i });
    fireEvent.click(trDemos[0]);
    expect(screen.getByRole('heading', { name: 'İlk 3' })).toBeInTheDocument();

    // Delete All My Data (two-tap confirmation)
    fireEvent.click(screen.getByRole('button', { name: /ayarlar/i }));
    const deleteBtn = screen.getByRole('button', { name: /tüm verilerimi sil/i });
    fireEvent.click(deleteBtn);
    fireEvent.click(
      screen.getByRole('button', { name: /tüm oturumları ve anahtarları kalıcı silmek/i })
    );

    // Back to clean empty state
    expect(screen.getByText(/empty your head\./i)).toBeInTheDocument();
  });
});
