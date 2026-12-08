import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Star, Trash2, Upload } from 'lucide-react';
import { apiFetch, ApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import type {
  FacingDirection,
  ListingPurpose,
  PropertyImageItem,
  PropertyItem,
  PropertyType,
  RentPeriod,
} from '../types';
import { FACING_LABELS, PROPERTY_TYPE_LABELS, PUBLICATION_STATUS_META } from '../utils/format';
import { AccessibleModal } from './AccessibleModal';
import { SafeImage } from './SafeImage';

interface ListingFormModalProps {
  open: boolean;
  editingProperty: PropertyItem | null;
  pageMode?: boolean;
  onClose: () => void;
  onSaved: (property: PropertyItem, statusMessage: string) => void;
  onDeleted?: (propertyId: string) => void;
}

const DRAFT_KEY_PREFIX = 'propers:listing-draft:v1:';
const AMENITIES_MARKER = '\n\nAmenities: ';

export function ListingFormModal({
  open,
  editingProperty,
  pageMode = false,
  onClose,
  onSaved,
  onDeleted,
}: ListingFormModalProps) {
  const { user } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const draftKey = `${DRAFT_KEY_PREFIX}${user?.id || 'guest'}`;
  const [draftReady, setDraftReady] = useState(false);
  const [propertyId, setPropertyId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [amenities, setAmenities] = useState('');
  const [propertyType, setPropertyType] = useState<PropertyType>('LAND_PLOT');
  const [listingPurpose, setListingPurpose] = useState<ListingPurpose>('SALE');
  const [price, setPrice] = useState('');
  const [rentPeriod, setRentPeriod] = useState<RentPeriod>('MONTHLY');
  const [totalAreaSqFt, setTotalAreaSqFt] = useState('');
  const [facingDirection, setFacingDirection] = useState<FacingDirection>('EAST');
  const [roadWidth, setRoadWidth] = useState('30 ft blacktop road');
  const [landmark, setLandmark] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [approvalStatus, setApprovalStatus] = useState<'NOT_PROVIDED' | 'PENDING_VERIFICATION'>(
    'NOT_PROVIDED'
  );
  const [approvalReference, setApprovalReference] = useState('');

  const [images, setImages] = useState<PropertyImageItem[]>([]);
  const [uploadCategory, setUploadCategory] = useState<'SITE_PHOTO' | 'LAYOUT'>('SITE_PHOTO');
  const [uploading, setUploading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [submittedProperty, setSubmittedProperty] = useState<PropertyItem | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const notifyImagesChanged = (updatedImages: PropertyImageItem[]) => {
    if (editingProperty) {
      onSaved({ ...editingProperty, images: updatedImages }, 'Property images updated.');
    }
  };

  useEffect(() => {
    if (!open) return;
    setDraftReady(false);
    setFeedback(null);
    setConfirmDelete(false);
    setSubmittedProperty(null);
    if (editingProperty) {
      setPropertyId(editingProperty.id);
      setTitle(editingProperty.title);
      const markerIndex = editingProperty.description.indexOf(AMENITIES_MARKER);
      setDescription(
        markerIndex === -1
          ? editingProperty.description
          : editingProperty.description.slice(0, markerIndex)
      );
      setAmenities(
        markerIndex === -1
          ? ''
          : editingProperty.description.slice(markerIndex + AMENITIES_MARKER.length)
      );
      setPropertyType(editingProperty.propertyType);
      setListingPurpose(editingProperty.listingPurpose);
      setPrice(String(editingProperty.price));
      setRentPeriod(editingProperty.rentPeriod || 'MONTHLY');
      setTotalAreaSqFt(String(editingProperty.totalAreaSqFt));
      setFacingDirection(editingProperty.facingDirection);
      setRoadWidth(editingProperty.roadWidth);
      setLandmark(editingProperty.landmark);
      setLocality(editingProperty.location.locality);
      setCity(editingProperty.location.city);
      setPostalCode(editingProperty.location.postalCode || '');
      setApprovalStatus(
        editingProperty.approvalStatus === 'PENDING_VERIFICATION'
          ? 'PENDING_VERIFICATION'
          : 'NOT_PROVIDED'
      );
      setApprovalReference(editingProperty.approvalReference || '');
      setImages(editingProperty.images);
      setDraftReady(true);
    } else {
      setPropertyId(null);
      setTitle('');
      setDescription('');
      setAmenities('');
      setPropertyType('LAND_PLOT');
      setListingPurpose('SALE');
      setPrice('');
      setRentPeriod('MONTHLY');
      setTotalAreaSqFt('');
      setFacingDirection('EAST');
      setRoadWidth('30 ft road');
      setLandmark('');
      setLocality('');
      setCity('');
      setPostalCode('');
      setApprovalStatus('NOT_PROVIDED');
      setApprovalReference('');
      setImages([]);

      let canSaveDraft = true;
      if (pageMode) {
        try {
          const stored = window.localStorage.getItem(draftKey);
          if (stored) {
            const draft = JSON.parse(stored) as Record<string, unknown>;
            if (typeof draft.title === 'string') setTitle(draft.title);
            if (typeof draft.description === 'string') setDescription(draft.description);
            if (typeof draft.amenities === 'string') setAmenities(draft.amenities);
            if (typeof draft.propertyId === 'string' || draft.propertyId === null) {
              setPropertyId(draft.propertyId);
            }
            if (draft.propertyType === 'LAND_PLOT' || draft.propertyType === 'AGRI_LAND' ||
                draft.propertyType === 'RESIDENTIAL_HOME' || draft.propertyType === 'APARTMENT' ||
                draft.propertyType === 'COMMERCIAL_SPACE') {
              setPropertyType(draft.propertyType);
            }
            if (draft.listingPurpose === 'SALE' || draft.listingPurpose === 'RENT') {
              setListingPurpose(draft.listingPurpose);
            }
            if (typeof draft.price === 'string') setPrice(draft.price);
            if (draft.rentPeriod === 'MONTHLY' || draft.rentPeriod === 'YEARLY') {
              setRentPeriod(draft.rentPeriod);
            }
            if (typeof draft.totalAreaSqFt === 'string') setTotalAreaSqFt(draft.totalAreaSqFt);
            if (typeof draft.facingDirection === 'string') {
              setFacingDirection(draft.facingDirection as FacingDirection);
            }
            if (typeof draft.roadWidth === 'string') setRoadWidth(draft.roadWidth);
            if (typeof draft.landmark === 'string') setLandmark(draft.landmark);
            if (typeof draft.locality === 'string') setLocality(draft.locality);
            if (typeof draft.city === 'string') setCity(draft.city);
            if (typeof draft.postalCode === 'string') setPostalCode(draft.postalCode);
            if (draft.approvalStatus === 'NOT_PROVIDED' ||
                draft.approvalStatus === 'PENDING_VERIFICATION') {
              setApprovalStatus(draft.approvalStatus);
            }
            if (typeof draft.approvalReference === 'string') {
              setApprovalReference(draft.approvalReference);
            }
            if (Array.isArray(draft.images)) {
              setImages(draft.images as PropertyImageItem[]);
            }
          }
        } catch {
          canSaveDraft = false;
          setFeedback({
            type: 'error',
            text: 'Your saved browser draft could not be read. The original data was left untouched.',
          });
        }
      }
      setDraftReady(canSaveDraft);
    }
  }, [open, editingProperty, pageMode, draftKey]);

  useEffect(() => {
    if (!pageMode || !open || editingProperty || !draftReady || submittedProperty) {
      return;
    }
    try {
      window.localStorage.setItem(
        draftKey,
        JSON.stringify({
          propertyId,
          title,
          description,
          amenities,
          propertyType,
          listingPurpose,
          price,
          rentPeriod,
          totalAreaSqFt,
          facingDirection,
          roadWidth,
          landmark,
          locality,
          city,
          postalCode,
          approvalStatus,
          approvalReference,
          images,
        })
      );
    } catch {
      setFeedback({
        type: 'error',
        text: 'Browser storage is unavailable, so this unfinished form cannot be saved locally.',
      });
    }
  }, [
    pageMode,
    open,
    editingProperty,
    draftReady,
    submittedProperty,
    draftKey,
    propertyId,
    title,
    description,
    amenities,
    propertyType,
    listingPurpose,
    price,
    rentPeriod,
    totalAreaSqFt,
    facingDirection,
    roadWidth,
    landmark,
    locality,
    city,
    postalCode,
    approvalStatus,
    approvalReference,
    images,
  ]);

  const buildPayload = () => ({
    title: title.trim(),
    description: `${description.trim()}${amenities.trim() ? `${AMENITIES_MARKER}${amenities.trim()}` : ''}`,
    propertyType,
    listingPurpose,
    price: Number(price),
    rentPeriod: listingPurpose === 'RENT' ? rentPeriod : null,
    totalAreaSqFt: Number(totalAreaSqFt),
    facingDirection,
    roadWidth: roadWidth.trim(),
    landmark: landmark.trim(),
    locality: locality.trim(),
    city: city.trim(),
    postalCode: postalCode.trim() || null,
    approvalStatus,
    approvalReference: approvalReference.trim() || null,
  });

  const saveDraftOrUpdate = async (): Promise<{ property: PropertyItem; message: string }> => {
    const payload = buildPayload();
    if (propertyId) {
      const res = await apiFetch<{ message: string; property: PropertyItem }>(
        `/properties/${propertyId}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      setPropertyId(res.property.id);
      return res;
    }

    const res = await apiFetch<{ message: string; property: PropertyItem }>('/properties', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setPropertyId(res.property.id);
    return res;
  };

  const handleSaveDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback(null);

    try {
      const res = await saveDraftOrUpdate();
      setFeedback({ type: 'success', text: res.message });
      onSaved(res.property, res.message);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Could not save listing draft. Check all fields and try again.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (saving) return;
    if (!formRef.current?.reportValidity()) return;
    setSaving(true);
    setFeedback(null);

    try {
      const saved = await saveDraftOrUpdate();
      const submitted = await apiFetch<{ message: string; property: PropertyItem }>(
        `/properties/${saved.property.id}/submit`,
        { method: 'POST' }
      );
      setFeedback({ type: 'success', text: submitted.message });
      onSaved(submitted.property, submitted.message);
      if (pageMode) {
        try {
          window.localStorage.removeItem(draftKey);
        } catch {
          setFeedback({
            type: 'error',
            text: 'Your property was submitted, but this browser could not clear its saved draft.',
          });
        }
        setSubmittedProperty(submitted.property);
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Could not submit listing for review. Please check required fields.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    e.target.value = '';

    setUploading(true);
    setFeedback(null);

    try {
      let targetId = propertyId;
      if (!targetId) {
        const created = await saveDraftOrUpdate();
        targetId = created.property.id;
      }

      let imageCount = images.length;
      let updatedImages = images;
      let uploadedCount = 0;
      const failures: string[] = [];

      for (const file of files) {
        try {
          const formData = new FormData();
          formData.append('image', file);
          formData.append('category', uploadCategory);
          formData.append('isCover', imageCount === 0 ? 'true' : 'false');

          const res = await apiFetch<{ image: PropertyImageItem }>(
            `/properties/${targetId}/images`,
            {
              method: 'POST',
              body: formData,
            }
          );

          updatedImages = [...updatedImages, res.image];
          setImages(updatedImages);
          imageCount += 1;
          uploadedCount += 1;
        } catch (err) {
          const reason =
            err instanceof ApiError
              ? err.message
              : 'Ensure the image is JPEG, PNG, or WebP under 5 MB.';
          failures.push(`${file.name}: ${reason}`);
        }
      }

      if (uploadedCount > 0) {
        notifyImagesChanged(updatedImages);
      }

      if (failures.length > 0) {
        setFeedback({
          type: 'error',
          text: `Uploaded ${uploadedCount} of ${files.length} photos. ${failures.join(' ')}`,
        });
      } else {
        setFeedback({
          type: 'success',
          text: `${uploadedCount} ${uploadedCount === 1 ? 'photo' : 'photos'} uploaded and optimized.`,
        });
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Image upload failed. Ensure your listing details are filled in and files are JPEG/PNG/WebP under 5 MB.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setUploading(false);
    }
  };

  const handleSetCover = async (imageId: string) => {
    if (!propertyId) return;
    try {
      await apiFetch(`/properties/${propertyId}/images/${imageId}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCover: true }),
      });
      const updatedImages = images.map((img) => ({ ...img, isCover: img.id === imageId }));
      setImages(updatedImages);
      notifyImagesChanged(updatedImages);
    } catch {
      setFeedback({ type: 'error', text: 'Could not update cover photo.' });
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!propertyId) return;
    try {
      await apiFetch(`/properties/${propertyId}/images/${imageId}`, { method: 'DELETE' });
      const removedImage = images.find((img) => img.id === imageId);
      const updatedImages = images.filter((img) => img.id !== imageId);
      if (removedImage?.isCover && updatedImages[0]) {
        updatedImages[0] = { ...updatedImages[0], isCover: true };
      }
      setImages(updatedImages);
      notifyImagesChanged(updatedImages);
    } catch {
      setFeedback({ type: 'error', text: 'Could not delete image.' });
    }
  };

  const handleDeleteListing = async () => {
    if (!propertyId || deleting) return;
    setDeleting(true);
    setFeedback(null);
    try {
      await apiFetch(`/properties/${propertyId}`, { method: 'DELETE' });
      onDeleted?.(propertyId);
      onClose();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiError ? err.message : 'Could not delete property listing.',
      });
    } finally {
      setDeleting(false);
    }
  };

  const statusMeta = editingProperty
    ? PUBLICATION_STATUS_META[editingProperty.publicationStatus]
    : null;

  if (pageMode && submittedProperty) {
    const isPublished = submittedProperty.publicationStatus === 'PUBLISHED';
    return (
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <section className="rounded-[28px] border border-[#C6E2D3] bg-white p-7 text-center shadow-sm sm:p-10">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#1B7A56]" aria-hidden="true" />
          <h1 className="mt-4 text-[29.7px] font-bold text-[#123326]">
            {isPublished ? 'Your property is ready to view' : 'Your property was submitted'}
          </h1>
          <p role="status" className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-[#52675D]">
            {feedback?.text}
          </p>
          <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-[#52675D]">
            This submission uses the existing Landnest account workflow. It is not publicly
            available unless its listing status is published.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            {isPublished && (
              <Link
                to={`/properties/${encodeURIComponent(submittedProperty.slug)}`}
                className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#1B7A56] px-6 py-3 text-[14px] font-bold text-white hover:bg-[#123326]"
              >
                View property
              </Link>
            )}
            <Link
              to="/account"
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-[#1B7A56] bg-white px-6 py-3 text-[14px] font-bold text-[#1B7A56] hover:bg-[#E7F5EE]"
            >
              Manage submission
            </Link>
            <Link
              to={submittedProperty.listingPurpose === 'RENT' ? '/rent-properties' : '/buy-properties'}
              className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-[#C6E2D3] bg-[#F7FBF8] px-6 py-3 text-[14px] font-bold text-[#123326] hover:bg-[#E7F5EE]"
            >
              Return to listings
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const formContent = (
      <form
        ref={formRef}
        onSubmit={handleSaveDraft}
        onInvalidCapture={() =>
          setFeedback({
            type: 'error',
            text: 'Complete the required fields and correct any highlighted values before continuing.',
          })
        }
        onInput={() => {
          if (feedback?.type === 'error') setFeedback(null);
        }}
        className="space-y-6"
      >
        {statusMeta && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6E2D3] bg-[#E7F5EE] px-4 py-3">
            <span className="text-[14px] font-bold text-[#123326]">
              Current Status:{' '}
              <span
                className={`ml-1 inline-flex rounded-full border px-3 py-0.5 text-[14px] ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </span>
            {editingProperty?.publicationStatus === 'PUBLISHED' && (
              <span className="text-[14px] text-[#8A4A18] font-bold">
                Editing a published listing returns it to review before updates appear publicly.
              </span>
            )}
          </div>
        )}

        {editingProperty?.adminReviewNote && (
          <div className="rounded-2xl border border-[#D8B490] bg-[#FDF3E7] px-4 py-3 text-[14px] text-[#8A4A18]">
            <strong>Reviewer note:</strong> {editingProperty.adminReviewNote}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 border-b border-[#C6E2D3] pb-2">
            <h2 className="text-[21.78px] font-bold text-[#123326]">Property basics</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-[#52675D]">
              Start with the property name and whether it is for sale or rent.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="listing-title" className="block mb-1.5 text-[14px] font-bold">
              Property Title*
            </label>
            <input
              id="listing-title"
              type="text"
              required
              minLength={4}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Green Meadow Corner Plot"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div>
            <label htmlFor="listing-purpose" className="block mb-1.5 text-[14px] font-bold">
              Listing Purpose*
            </label>
            <select
              id="listing-purpose"
              value={listingPurpose}
              onChange={(e) => setListingPurpose(e.target.value as ListingPurpose)}
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            >
              <option value="SALE">For Sale</option>
              <option value="RENT">For Rent</option>
            </select>
          </div>

          <div>
            <label htmlFor="listing-type" className="block mb-1.5 text-[14px] font-bold">
              Property Type*
            </label>
            <select
              id="listing-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyType)}
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            >
              {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((key) => (
                <option key={key} value={key}>
                  {PROPERTY_TYPE_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 mt-2 border-b border-[#C6E2D3] pb-2">
            <h2 className="text-[21.78px] font-bold text-[#123326]">Location details</h2>
          </div>

          <div>
            <label htmlFor="listing-locality" className="block mb-1.5 text-[14px] font-bold">
              Area / Locality*
            </label>
            <input
              id="listing-locality"
              type="text"
              required
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g. Anna Nagar"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div>
            <label htmlFor="listing-city" className="block mb-1.5 text-[14px] font-bold">
              City*
            </label>
            <input
              id="listing-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Coimbatore"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2 mt-2 border-b border-[#C6E2D3] pb-2">
            <h2 className="text-[21.78px] font-bold text-[#123326]">
              Pricing, area &amp; specifications
            </h2>
          </div>

          <div>
            <label htmlFor="listing-price" className="block mb-1.5 text-[14px] font-bold">
              Asking Price (₹)*
            </label>
            <input
              id="listing-price"
              type="number"
              inputMode="numeric"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 1250000"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          {listingPurpose === 'RENT' ? (
            <div>
              <label htmlFor="listing-rent-period" className="block mb-1.5 text-[14px] font-bold">
                Rent Period*
              </label>
              <select
                id="listing-rent-period"
                value={rentPeriod}
                onChange={(e) => setRentPeriod(e.target.value as RentPeriod)}
                className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
              >
                <option value="MONTHLY">Per Month</option>
                <option value="YEARLY">Per Year</option>
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="listing-postal" className="block mb-1.5 text-[14px] font-bold">
                Postal Code (Optional)
              </label>
              <input
                id="listing-postal"
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                placeholder="e.g. 625107"
                className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
              />
            </div>
          )}

          <div>
            <label htmlFor="listing-area" className="block mb-1.5 text-[14px] font-bold">
              Total Area (sq.ft)*
            </label>
            <input
              id="listing-area"
              type="number"
              inputMode="numeric"
              min={50}
              required
              value={totalAreaSqFt}
              onChange={(e) => setTotalAreaSqFt(e.target.value)}
              placeholder="e.g. 1200"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div>
            <label htmlFor="listing-facing" className="block mb-1.5 text-[14px] font-bold">
              Facing Direction*
            </label>
            <select
              id="listing-facing"
              value={facingDirection}
              onChange={(e) => setFacingDirection(e.target.value as FacingDirection)}
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            >
              {(Object.keys(FACING_LABELS) as FacingDirection[]).map((dir) => (
                <option key={dir} value={dir}>
                  {FACING_LABELS[dir]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="listing-road" className="block mb-1.5 text-[14px] font-bold">
              Road Width*
            </label>
            <input
              id="listing-road"
              type="text"
              required
              value={roadWidth}
              onChange={(e) => setRoadWidth(e.target.value)}
              placeholder="e.g. 30 ft blacktop road"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div>
            <label htmlFor="listing-landmark" className="block mb-1.5 text-[14px] font-bold">
              Nearby Landmark*
            </label>
            <input
              id="listing-landmark"
              type="text"
              required
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              placeholder="e.g. Near Ring Road Junction"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div>
            <label htmlFor="listing-approval" className="block mb-1.5 text-[14px] font-bold">
              Approval Status
            </label>
            <select
              id="listing-approval"
              value={approvalStatus}
              onChange={(e) =>
                setApprovalStatus(e.target.value as 'NOT_PROVIDED' | 'PENDING_VERIFICATION')
              }
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            >
              <option value="NOT_PROVIDED">Not provided</option>
              <option value="PENDING_VERIFICATION">Submit reference for verification</option>
            </select>
          </div>

          <div>
            <label htmlFor="listing-approval-ref" className="block mb-1.5 text-[14px] font-bold">
              Approval / Document Reference (Optional)
            </label>
            <input
              id="listing-approval-ref"
              type="text"
              value={approvalReference}
              onChange={(e) => setApprovalReference(e.target.value)}
              placeholder="e.g. DTCP / Patta reference note"
              className="min-h-[52px] w-full rounded-2xl border border-[#C6E2D3] bg-white px-4 text-[14px]"
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-2 border-b border-[#C6E2D3] pb-2">
              <h2 className="text-[21.78px] font-bold text-[#123326]">
                Description &amp; amenities
              </h2>
            </div>
            <label htmlFor="listing-description" className="block mb-1.5 text-[14px] font-bold">
              Property Description*
            </label>
            <textarea
              id="listing-description"
              required
              minLength={15}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the property, surroundings, access, and key highlights..."
              className="w-full rounded-2xl border border-[#C6E2D3] bg-white p-4 text-[14px]"
            />
            <label htmlFor="listing-amenities" className="mt-4 block mb-1.5 text-[14px] font-bold">
              Amenities / features (optional)
            </label>
            <textarea
              id="listing-amenities"
              rows={3}
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              placeholder="Add features separated by commas, such as gated access, water connection, or corner plot."
              className="w-full rounded-2xl border border-[#C6E2D3] bg-white p-4 text-[14px]"
            />
          </div>
        </div>

        {/* Photo Upload Section */}
        <div className="rounded-2xl border border-[#C6E2D3] bg-[#E7F5EE]/60 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-[14px] font-bold text-[#123326] flex items-center gap-2">
                <ImagePlus className="h-5 w-5 text-[#1B7A56]" aria-hidden="true" />
                <span>Property Photographs &amp; Layout</span>
              </h3>
              <p className="text-[14px] text-[#52675D]">
                Upload multiple JPEG, PNG, or WebP images (up to 5 MB each). Save required fields
                first or upload directly after filling them above.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Image category"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as 'SITE_PHOTO' | 'LAYOUT')}
                className="min-h-[44px] rounded-full border border-[#C6E2D3] bg-white px-4 text-[14px] font-bold"
              >
                <option value="SITE_PHOTO">Site Photo</option>
                <option value="LAYOUT">Layout Diagram</option>
              </select>

              <label className="relative inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#1B7A56] px-5 py-2 text-[14px] font-bold text-white hover:bg-[#0F766E]">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={uploading}
                  onChange={handleFileChange}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
              </label>
            </div>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((img) => (
                <div
                  key={img.id}
                  className="relative overflow-hidden rounded-2xl border border-[#C6E2D3] bg-white p-2 space-y-2"
                >
                  <div className="h-48 w-full overflow-hidden rounded-xl bg-[#E7F5EE] sm:h-56">
                    <SafeImage
                      src={img.imageUrl}
                      alt={img.altText}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => void handleSetCover(img.id)}
                      className={`inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1 text-[12.87px] font-bold ${
                        img.isCover
                          ? 'bg-[#1B7A56] text-white'
                          : 'bg-[#E7F5EE] text-[#123326] hover:bg-[#E6F4F1]'
                      }`}
                    >
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{img.isCover ? 'Cover' : 'Set Cover'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDeleteImage(img.id)}
                      aria-label="Remove image"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C6E2D3] text-[#8A4A18] hover:bg-[#FDF3E7]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {pageMode && user && (
          <section className="w-full min-w-0 rounded-2xl border border-[#C6E2D3] bg-white p-5 sm:p-6">
            <h2 className="text-[21.78px] font-bold text-[#123326]">Owner &amp; contact details</h2>
            <p className="mt-1 text-[14px] text-[#52675D]">
              These account details identify the listing owner.
            </p>
            <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="text-[14px] font-semibold text-[#52675D]">Name</dt>
                <dd className="mt-1 break-words text-[14px] font-bold text-[#123326]">
                  {user.fullName}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[14px] font-semibold text-[#52675D]">Email</dt>
                <dd className="mt-1 break-all text-[14px] font-bold text-[#123326]">
                  {user.email}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[14px] font-semibold text-[#52675D]">Phone</dt>
                <dd className="mt-1 break-words text-[14px] font-bold text-[#123326]">
                  {user.phone}
                </dd>
              </div>
            </dl>
          </section>
        )}

        {pageMode && (
          <section className="w-full min-w-0 rounded-2xl border border-[#C6E2D3] bg-[#E7F5EE] p-5">
            <h2 className="text-[21.78px] font-bold text-[#123326]">Review &amp; submit</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#3E584A]">
              You can save a draft in your account and return to it later. Submitting uses the
              existing account review flow; it does not make the property public automatically.
              Unfinished form details are also saved in this browser.
            </p>
          </section>
        )}

        {feedback && (
          <p
            role="status"
            className={`rounded-2xl border px-4 py-3 text-[14px] sm:text-[14px] font-bold ${
              feedback.type === 'success'
                ? 'border-[#1B7A56] bg-[#E7F5EE] text-[#123326]'
                : 'border-[#D8B490] bg-[#FDF3E7] text-[#8A4A18]'
            }`}
          >
            {feedback.text}
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || deleting}
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-full border border-[#1B7A56] bg-white px-6 py-3 text-[14px] font-bold text-[#1B7A56] hover:bg-[#E7F5EE] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Draft'}
          </button>

          <button
            type="button"
            disabled={saving || deleting}
            onClick={() => void handleSubmitForReview()}
            className="flex min-h-[52px] flex-1 items-center justify-center rounded-full bg-[#1B7A56] px-6 py-3 text-[14px] font-bold text-white hover:bg-[#0F766E] disabled:opacity-60"
          >
            {saving ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>

        {propertyId && (
          <div className="border-t border-[#E7F5EE] pt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[14px] text-[#52675D]">
              Want to remove this property permanently?
            </span>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDeleteListing()}
                  className="min-h-[44px] rounded-full bg-[#8A4A18] px-5 py-2 text-[14px] font-bold text-white disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[44px] rounded-full border border-[#C6E2D3] px-4 py-2 text-[14px] font-bold text-[#123326]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D8B490] bg-[#FDF3E7] px-5 py-2 text-[14px] font-bold text-[#8A4A18]"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete Property</span>
              </button>
            )}
          </div>
        )}
      </form>
  );

  if (pageMode) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-7 sm:px-6 sm:pt-10">
        <Link
          to={editingProperty ? '/account' : '/'}
          className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-bold text-[#1B7A56] hover:text-[#123326]"
        >
          <span aria-hidden="true">←</span>
          Back to properties
        </Link>
        <header className="my-7 rounded-[30px] border border-[#C6E2D3] bg-gradient-to-br from-[#E7F5EE] via-[#E6F4F1] to-[#FDF3E7] p-6 shadow-sm sm:p-8">
          <p className="text-[14px] font-bold uppercase tracking-[0.12em] text-[#1B7A56]">
            PROPERS.IN PROPERTY LISTING
          </p>
          <h1 className="mt-2 text-[clamp(27.72px,3.96vw,41.58px)] font-bold leading-tight text-[#123326]">
            Add a property
          </h1>
          <p className="mt-3 max-w-3xl text-[14px] leading-relaxed text-[#3E584A]">
            Share the details buyers and renters need. Save your progress in this browser, then
            save a draft or submit through your Landnest account.
          </p>
        </header>
        <div className="rounded-[26px] border border-[#C6E2D3] bg-white p-4 shadow-sm sm:p-8">
          {formContent}
        </div>
      </main>
    );
  }

  return (
    <AccessibleModal
      open={open}
      onClose={onClose}
      title={editingProperty ? 'Edit Property Listing' : 'Add Free Property Listing'}
      subtitle="Save a draft in your account and submit for team review before public listing."
      maxWidthClass="max-w-4xl"
      fullScreenMobile
      fullScreen={Boolean(editingProperty)}
    >
      {formContent}
    </AccessibleModal>
  );
}
