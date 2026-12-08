import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AddPropertyPage } from '../pages/AddPropertyPage';
import { ListingFormModal } from '../components/ListingFormModal';
import { MyPropertiesSection } from '../components/MyPropertiesSection';
import { AuthModal } from '../components/AuthModal';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { apiFetch } from '../api/client';
import type { PropertyImageItem, PropertyItem } from '../types';

vi.mock('../api/client', () => ({
  apiFetch: vi.fn(),
  ApiError: class ApiError extends Error {},
  resolveApiAssetUrl: (url: string) => url,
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
    authModalOpen: true,
    authModalNotice: null,
    closeAuthModal: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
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

  it('lets a user request a password reset link from sign in', async () => {
    vi.mocked(apiFetch).mockResolvedValueOnce({
      message: 'If an account exists for that email, a password reset link has been sent.',
    } as never);

    render(
      <MemoryRouter>
        <AuthModal />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));
    fireEvent.change(screen.getByLabelText('Email Address*'), {
      target: { value: 'owner@example.com' },
    });
    expect(screen.queryByLabelText('Password*')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Send Reset Link' }));

    await waitFor(() => expect(apiFetch).toHaveBeenCalledWith(
      '/auth/forgot-password',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'owner@example.com' }),
      })
    ));
    expect(await screen.findByRole('status')).toHaveTextContent(/password reset link has been sent/i);
  });

  it('requires matching passwords before submitting a reset link', async () => {
    render(
      <MemoryRouter initialEntries={['/reset-password?token=one-time-token']}>
        <ResetPasswordPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText('New password'), {
      target: { value: 'ChangedPassword123' },
    });
    fireEvent.change(screen.getByLabelText('Confirm new password'), {
      target: { value: 'DifferentPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Update Password' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('The passwords do not match.');
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it('shows approved and pending listings with distinct owner-facing statuses', async () => {
    const listing: PropertyItem = {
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
      publicationStatus: 'PUBLISHED',
      isFeatured: false,
      isDemo: false,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      publishedAt: '2026-01-02T00:00:00.000Z',
      location: { id: 'location-test', locality: 'Madurai', city: 'Madurai', state: 'Tamil Nadu' },
      images: [],
      isFavorited: false,
    };
    vi.mocked(apiFetch).mockResolvedValueOnce({
      items: [
        listing,
        { ...listing, id: 'pending-property', title: 'Pending property', publicationStatus: 'PENDING_REVIEW' },
      ],
    } as never);

    render(
      <MyPropertiesSection
        onOpenNewListing={vi.fn()}
        onEditListing={vi.fn()}
        listingRefreshNonce={0}
      />
    );

    const approvedStatus = await screen.findByText('Admin approved');
    expect(approvedStatus.closest('span')).toHaveClass('bg-[#1B7A56]');
    const pendingStatus = screen.getByText('Waiting for admin approval');
    expect(pendingStatus.closest('span')).toHaveClass('bg-[#FDF3E7]');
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
