import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AddPropertyPage } from '../pages/AddPropertyPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 'owner-test',
      fullName: 'Test Owner',
      email: 'owner@example.com',
      phone: '+91 90000 00000',
      role: 'USER',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
    loading: false,
    openAuthModal: vi.fn(),
  }),
}));

describe('AddPropertyPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the listing form as a page and restores its browser draft', () => {
    window.localStorage.setItem(
      'landnest:listing-draft:v1:owner-test',
      JSON.stringify({
        title: 'Saved garden plot',
        description: 'A quiet plot close to the ring road.',
        listingPurpose: 'RENT',
      })
    );

    render(
      <MemoryRouter>
        <AddPropertyPage onSaved={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: 'Add a property' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Property Title/)).toHaveValue('Saved garden plot');
    expect(screen.getByLabelText(/Listing Purpose/)).toHaveValue('RENT');
    expect(
      screen.getByRole('heading', { name: 'Owner & contact details' }).closest('section')
        ?.parentElement
    ).toHaveClass('space-y-6');
  });

  it('persists edits to the unfinished form in localStorage', async () => {
    render(
      <MemoryRouter>
        <AddPropertyPage onSaved={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Property Title/), {
      target: { value: 'Willow corner property' },
    });

    await waitFor(() => {
      const saved = window.localStorage.getItem('landnest:listing-draft:v1:owner-test');
      expect(saved).not.toBeNull();
      expect(JSON.parse(saved || '{}').title).toBe('Willow corner property');
    });
  });
});
