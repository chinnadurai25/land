import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AddPropertyPage } from '../pages/AddPropertyPage';
import { ListingFormModal } from '../components/ListingFormModal';
import { apiFetch } from '../api/client';
import type { PropertyImageItem, PropertyItem } from '../types';

vi.mock('../api/client', () => ({
  apiFetch: vi.fn(),
  ApiError: class ApiError extends Error {},
}));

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
    vi.mocked(apiFetch).mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the listing form as a page and restores its browser draft', () => {
    window.localStorage.setItem(
      'propers:listing-draft:v1:owner-test',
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
      const saved = window.localStorage.getItem('propers:listing-draft:v1:owner-test');
      expect(saved).not.toBeNull();
      expect(JSON.parse(saved || '{}').title).toBe('Willow corner property');
    });
  });

  it('uploads all selected images one at a time and reports partial failures', async () => {
    const property: PropertyItem = {
      id: 'property-test',
      ownerId: 'owner-test',
      title: 'Test property',
      slug: 'test-property',
      description: 'A property description that is long enough.',
      propertyType: 'LAND_PLOT',
      listingPurpose: 'SALE',
      price: 1000000,
      rentPeriod: null,
      totalAreaSqFt: 1200,
      areaInCents: 2.75,
      pricePerSqFt: 833,
      facingDirection: 'EAST',
      roadWidth: '30 ft road',
      approvalStatus: 'NOT_PROVIDED',
      approvalReference: null,
      landmark: 'Near the main road',
      publicationStatus: 'DRAFT',
      isFeatured: false,
      isDemo: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      publishedAt: null,
      location: { id: 'location-test', locality: 'Madurai', city: 'Madurai', state: 'Tamil Nadu' },
      images: [],
      isFavorited: false,
    };
    const uploadedImage: PropertyImageItem = {
      id: 'image-1',
      imageUrl: '/image-1.webp',
      thumbnailUrl: '/image-1-thumb.webp',
      altText: 'Site photo',
      category: 'SITE_PHOTO',
      displayOrder: 0,
      isCover: true,
    };
    vi.mocked(apiFetch)
      .mockResolvedValueOnce({ image: uploadedImage } as never)
      .mockRejectedValueOnce(new Error('Storage unavailable'));

    render(
      <MemoryRouter>
        <ListingFormModal
          open
          editingProperty={property}
          onClose={vi.fn()}
          onSaved={vi.fn()}
        />
      </MemoryRouter>
    );

    const firstFile = new File(['first'], 'first.jpg', { type: 'image/jpeg' });
    const secondFile = new File(['second'], 'second.png', { type: 'image/png' });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    expect(input).toHaveAttribute('multiple');
    fireEvent.change(input!, { target: { files: [firstFile, secondFile] } });

    await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(2));
    const firstRequest = vi.mocked(apiFetch).mock.calls[0][1];
    const secondRequest = vi.mocked(apiFetch).mock.calls[1][1];
    expect((firstRequest?.body as FormData).get('image')).toBe(firstFile);
    expect((firstRequest?.body as FormData).get('isCover')).toBe('true');
    expect((secondRequest?.body as FormData).get('image')).toBe(secondFile);
    expect((secondRequest?.body as FormData).get('isCover')).toBe('false');
    expect(screen.getByText(/Uploaded 1 of 2 photos/)).toBeInTheDocument();
    expect(screen.getByText(/second\.png/)).toBeInTheDocument();
  });
});
