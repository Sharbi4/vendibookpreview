import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import RelayStatus from '../RelayStatus';

describe('RelayStatus', () => {
  it('tells the sender a held message is not delivered yet', () => {
    render(<RelayStatus message={{ held_for_relay: true }} isOwn />);
    expect(screen.getByText('Not delivered yet')).toBeTruthy();
  });

  it('tells the sender a declined message was not delivered', () => {
    render(<RelayStatus message={{ held_for_relay: true, relay_declined_at: '2026-10-25T23:00:00Z' }} isOwn />);
    expect(screen.getByText('Not delivered')).toBeTruthy();
  });

  it('shows no admin label on a delivered copy', () => {
    const { container } = render(<RelayStatus message={{ held_for_relay: false, relayed_from: 'orig' }} isOwn />);
    expect(container.textContent).toBe('');
  });

  it('shows nothing for an ordinary visible message', () => {
    const { container } = render(<RelayStatus message={{ held_for_relay: false }} isOwn={false} />);
    expect(container.textContent).toBe('');
  });
});
