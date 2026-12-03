import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  ExternalLink,
  Heart,
  Landmark,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Ruler,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { apiFetch, ApiError } from '../api/client';
import { PropertyCard } from '../components/PropertyCard';
import { SafeImage } from '../components/SafeImage';
import { useAuth } from '../context/AuthContext';
import type { LocationItem, PropertyItem } from '../types';
import {
  APPROVAL_LABELS,
  FACING_LABELS,
  PROPERTY_TYPE_LABELS,
  formatINR,
  formatLocationLine,
  formatPropertyPrice,
  formatSqFt,
} from '../utils/format';
import { toLocalitySlug, useSeoMeta } from '../utils/seo';

interface RouteState {
  returnTo?: string;
}

export function PropertyDetailsPage() {
  const { propertyId } = useParams<{ propertyId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, openAuthModal } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const returnTo = (location.state as RouteState | null)?.returnTo;
  const touchStartX = useRef<number | null>(null);

  const [property, setProperty] = useState<PropertyItem | null>(null);
  const [related, setRelated] = useState<PropertyItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [captchaId, setCaptchaId] = useState('');
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useSeoMeta(
    property
      ? `${property.title} in ${property.location.locality}, Madurai | landnest.`
      : 'Property details | landnest.',
    property?.description.slice(0, 155) ||
      'Explore property details, specifications, location, and inquiry options on Landnest.',
    property ? `/properties/${property.slug}` : undefined
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [propertyId]);

  useEffect(() => {
    if (!propertyId) return;
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setProperty(null);
    setRelated([]);
    setActiveIndex(0);

    apiFetch<{ property: PropertyItem }>(
      `/properties/${encodeURIComponent(propertyId)}`,
      { signal: controller.signal }
    )
      .then(({ property: loadedProperty }) => {
        setProperty(loadedProperty);
        setMessage(
          `Hello Landnest team, I would like more details about "${loadedProperty.title}" in ${loadedProperty.location.locality}.`
        );
        const query = new URLSearchParams({
          purpose: loadedProperty.listingPurpose,
          location: loadedProperty.location.locality,
          page: '1',
          pageSize: '6',
          sort: 'newest',
        });
        return apiFetch<{ items: PropertyItem[] }>(`/properties?${query.toString()}`, {
          signal: controller.signal,
        }).then((result) => {
          setRelated(result.items.filter((item) => item.id !== loadedProperty.id).slice(0, 3));
        });
      })
      .catch(async (error: unknown) => {
        if ((error as Error).name === 'AbortError') return;
        if (error instanceof ApiError && error.status === 404) {
          try {
            const { locations } = await apiFetch<{ locations: LocationItem[] }>('/locations', {
              signal: controller.signal,
            });
            const oldLocality = locations.find(
              (item) => toLocalitySlug(item.locality) === propertyId
            );
            if (oldLocality) {
              const params = new URLSearchParams(location.search);
              const purpose = params.get('purpose') === 'RENT' ? 'rent' : 'buy';
              params.delete('purpose');
              const search = params.toString();
              navigate(
                `/${purpose}-properties/${encodeURIComponent(propertyId)}${search ? `?${search}` : ''}`,
                { replace: true }
              );
              return;
            }
          } catch (resolveError) {
            if ((resolveError as Error).name === 'AbortError') return;
          }
          setNotFound(true);
        } else {
          setNotFound(false);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [propertyId, location.search, navigate]);

  const images = useMemo(() => {
    if (!property) return [];
    if (property.images.length) return property.images;
    return [
      {
        id: 'fallback',
        imageUrl: '/images/plot-bama.svg',
        altText: property.title,
        category: 'SITE_PHOTO' as const,
        displayOrder: 0,
        isCover: true,
      },
    ];
  }, [property]);

  const loadCaptcha = useCallback(async () => {
    try {
      const data = await apiFetch<{ challengeId: string; question: string }>('/captcha');
      setCaptchaId(data.challengeId);
      setCaptchaQuestion(data.question);
      setCaptchaAnswer('');
    } catch {
      setCaptchaQuestion('Unable to load check. Please refresh.');
    }
  }, []);

  useEffect(() => {
    if (showInquiryForm && !captchaId) void loadCaptcha();
  }, [showInquiryForm, captchaId, loadCaptcha]);

  const handleToggleFavorite = async (item: PropertyItem) => {
    if (!user) {
      openAuthModal({
        notice: 'Sign in or create an account to save properties across your devices.',
      });
      return;
    }
    const nextFavorited = !item.isFavorited;
    if (property?.id === item.id) {
      setProperty({ ...property, isFavorited: nextFavorited });
    }
    setRelated((items) =>
      items.map((relatedItem) =>
        relatedItem.id === item.id ? { ...relatedItem, isFavorited: nextFavorited } : relatedItem
      )
    );
    try {
      await apiFetch(`/me/favorites/${item.id}`, {
        method: nextFavorited ? 'POST' : 'DELETE',
      });
    } catch {
      if (property?.id === item.id) {
        setProperty({ ...property, isFavorited: !nextFavorited });
      }
      setRelated((items) =>
        items.map((relatedItem) =>
          relatedItem.id === item.id
            ? { ...relatedItem, isFavorited: !nextFavorited }
            : relatedItem
        )
      );
    }
  };

  const handleInquirySubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!property || submitting) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await apiFetch<{ message: string }>('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          propertyId: property.id,
          name,
          email,
          phone,
          propertyType: PROPERTY_TYPE_LABELS[property.propertyType],
          message,
          captchaChallengeId: captchaId,
          captchaAnswer,
        }),
      });
      setFeedback({ type: 'success', text: result.message });
      setName('');
      setEmail('');
      setPhone('');
      setCaptchaAnswer('');
      void loadCaptcha();
    } catch (error) {
      setFeedback({
        type: 'error',
        text:
          error instanceof ApiError
            ? error.message
            : 'Could not save your inquiry. Please verify your entries and try again.',
      });
      if (error instanceof ApiError && error.code === 'INVALID_CAPTCHA') void loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  };

  const goBack = () => {
    navigate(
      returnTo || (property?.listingPurpose === 'RENT' ? '/rent-properties' : '/buy-properties'),
      { replace: true }
    );
  };

  if (loading) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-16 sm:px-6">
        <p role="status" className="text-center text-[17.82px] text-[#52675D]">
          Loading property details…
        </p>
      </main>
    );
  }

  if (!property) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <h1 className="text-[29.7px] font-bold text-[#123326]">
          {notFound ? 'Property not found' : 'Unable to load this property'}
        </h1>
        <p className="mt-3 text-[16.83px] leading-relaxed text-[#52675D]">
          {notFound
            ? 'This listing may have been removed or is no longer available.'
            : 'Please check your connection and try again, or return to the property listings.'}
        </p>
        <button
          type="button"
          onClick={goBack}
          className="mt-7 inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#1B7A56] px-6 py-3 text-[15.84px] font-bold text-white transition hover:bg-[#123326]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Back to properties
        </button>
      </main>
    );
  }

  const currentImage = images[activeIndex] || images[0];
  const isLayout = currentImage.category === 'LAYOUT';
  const amenitiesMarker = '\n\nAmenities: ';
  const amenitiesIndex = property.description.indexOf(amenitiesMarker);
  const descriptionText =
    amenitiesIndex === -1 ? property.description : property.description.slice(0, amenitiesIndex);
  const amenitiesText =
    amenitiesIndex === -1
      ? ''
      : property.description.slice(amenitiesIndex + amenitiesMarker.length);
  const locationLabel = formatLocationLine(property.location.locality, property.location.city);
  const locationQuery = encodeURIComponent(
    `${property.location.locality}, ${property.location.city}, ${property.location.state}`
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${locationQuery}`;
  const contactPhone = property.owner?.phone || '+914522530100';
  const whatsappUrl = `https://wa.me/${contactPhone.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hello Landnest, I am interested in "${property.title}" at ${locationLabel} (${formatPropertyPrice(
      property.price,
      property.listingPurpose,
      property.rentPeriod
    )}).`
  )}`;

  const moveImage = (direction: -1 | 1) => {
    setActiveIndex((index) => (index + direction + images.length) % images.length);
  };
  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(distance) > 45 && images.length > 1) moveImage(distance > 0 ? -1 : 1);
    touchStartX.current = null;
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-7 sm:px-6 sm:pt-10">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[13.86px] text-[#52675D]">
        <Link to="/" className="rounded-sm hover:text-[#1B7A56]">Home</Link>
        <span aria-hidden="true">/</span>
        <button type="button" onClick={goBack} className="hover:text-[#1B7A56]">
          Properties
        </button>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="max-w-[55vw] truncate font-semibold text-[#123326]">
          {property.title}
        </span>
      </nav>

      <button
        type="button"
        onClick={goBack}
        className="mb-7 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-4 py-2 text-[14.85px] font-bold text-[#1B7A56] transition hover:bg-[#E7F5EE]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to properties
      </button>

      <motion.header
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.35 }}
        className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#1B7A56] px-3.5 py-1.5 text-[13.86px] font-bold text-white">
              {property.listingPurpose === 'SALE' ? 'BUY' : 'RENT'}
            </span>
            <span className="rounded-full bg-[#E7F5EE] px-3.5 py-1.5 text-[13.86px] font-bold text-[#123326]">
              {PROPERTY_TYPE_LABELS[property.propertyType]}
            </span>
            {property.isDemo && (
              <span className="rounded-full border border-[#C6E2D3] bg-white px-3.5 py-1.5 text-[13.86px] font-bold text-[#52675D]">
                Sample listing
              </span>
            )}
          </div>
          <h1 className="break-words text-[clamp(27.72px,3.96vw,45.54px)] font-bold leading-tight tracking-tight text-[#123326]">
            {property.title}
          </h1>
          <p className="mt-3 flex items-start gap-2 text-[16.83px] text-[#52675D]">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#1B7A56]" aria-hidden="true" />
            <span>
              {locationLabel}
              {property.location.state ? `, ${property.location.state}` : ''}
              {property.location.postalCode ? ` ${property.location.postalCode}` : ''}
            </span>
          </p>
        </div>
        <p className="shrink-0 text-[29.7px] font-bold text-[#1B7A56] sm:text-[35.64px]">
          {formatPropertyPrice(property.price, property.listingPurpose, property.rentPeriod)}
        </p>
      </motion.header>

      {property.isDemo && (
        <div className="mb-7 flex items-start gap-3 rounded-2xl border border-[#C6E2D3] bg-[#E7F5EE] p-4 text-[14.85px] leading-relaxed text-[#123326]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#1B7A56]" aria-hidden="true" />
          <p>
            Sample property details are illustrative. Verify original land records and official
            survey plans before any transaction.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="min-w-0 space-y-8">
          <section aria-label="Property photo gallery" className="space-y-3">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative aspect-[16/10] max-h-[620px] overflow-hidden rounded-[26px] border border-[#C6E2D3] bg-[#E7F5EE] sm:aspect-[16/9]"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentImage.id}
                  initial={shouldReduceMotion ? false : { opacity: 0.5, scale: 1.01 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0.5 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                  className="h-full w-full"
                >
                  <SafeImage
                    src={currentImage.imageUrl}
                    alt={currentImage.altText}
                    eager
                    className={`h-full w-full ${isLayout ? 'bg-[#F7FBF8] object-contain p-3' : 'object-cover'}`}
                  />
                </motion.div>
              </AnimatePresence>
              <span className="absolute left-4 top-4 rounded-full bg-[#123326]/90 px-4 py-2 text-[13.86px] font-bold text-white">
                Image {activeIndex + 1} of {images.length}
              </span>
              <button
                type="button"
                onClick={() => void handleToggleFavorite(property)}
                aria-label={property.isFavorited ? 'Remove from saved properties' : 'Save property'}
                aria-pressed={property.isFavorited}
                className={`absolute right-4 top-4 flex h-12 w-12 items-center justify-center rounded-full shadow-md transition ${
                  property.isFavorited ? 'bg-[#1B7A56] text-white' : 'bg-white/95 text-[#123326] hover:bg-white'
                }`}
              >
                <Heart className={`h-5 w-5 ${property.isFavorited ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => moveImage(-1)}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#123326] shadow-md hover:bg-white"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(1)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#123326] shadow-md hover:bg-white"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            {isLayout && (
              <p className="flex items-start gap-2 rounded-xl border border-[#D8B490] bg-[#FDF3E7] px-4 py-3 text-[13.86px] text-[#754018]">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                Illustrative layout diagram only — not a legal survey plan or government sketch.
              </p>
            )}
            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2" aria-label="Choose gallery image">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`View image ${index + 1}: ${image.altText}`}
                    aria-current={index === activeIndex ? 'true' : undefined}
                    className={`h-[76px] w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      index === activeIndex ? 'border-[#1B7A56]' : 'border-[#C6E2D3] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={image.thumbnailUrl || image.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[24px] border border-[#C6E2D3] bg-white p-5 sm:p-7">
            <h2 className="text-[27.72px] font-bold text-[#123326]">About this property</h2>
            <p className="mt-4 whitespace-pre-line text-[16.83px] leading-[1.8] text-[#3E584A]">
              {descriptionText}
            </p>
          </section>

          {amenitiesText && (
            <section className="rounded-[24px] border border-[#C6E2D3] bg-white p-5 sm:p-7">
              <h2 className="text-[27.72px] font-bold text-[#123326]">Amenities &amp; features</h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {amenitiesText
                  .split(',')
                  .map((feature) => feature.trim())
                  .filter(Boolean)
                  .map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[15.84px] text-[#3E584A]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1B7A56]" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="specifications-heading">
            <h2 id="specifications-heading" className="mb-4 text-[27.72px] font-bold text-[#123326]">
              Property specifications
            </h2>
            <dl className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-2 xl:grid-cols-3">
              {[
                ['Total area', formatSqFt(property.totalAreaSqFt)],
                ['Area in cents', `${property.areaInCents} cents`],
                ['Facing', FACING_LABELS[property.facingDirection]],
                ['Road width', property.roadWidth],
                [
                  property.listingPurpose === 'SALE' ? 'Price per sq.ft' : 'Rate per sq.ft',
                  `${formatINR(property.pricePerSqFt)}/sq.ft`,
                ],
                ['Nearby landmark', property.landmark],
                [
                  'Approval',
                  `${APPROVAL_LABELS[property.approvalStatus]}${
                    property.approvalReference ? ` — ${property.approvalReference}` : ''
                  }`,
                ],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-[#C6E2D3] bg-white p-4">
                  <dt className="text-[13.86px] font-medium text-[#52675D]">{label}</dt>
                  <dd className="mt-1 break-words text-[15.84px] font-bold text-[#123326]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-[24px] border border-[#C6E2D3] bg-[#E7F5EE] p-5 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#1B7A56] text-white">
                  <MapPin className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[21.78px] font-bold text-[#123326]">Location</h2>
                  <p className="mt-1 text-[15.84px] text-[#3E584A]">
                    {locationLabel}, {property.location.state}
                  </p>
                </div>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#1B7A56] bg-white px-5 py-3 text-[14.85px] font-bold text-[#1B7A56] hover:bg-[#1B7A56] hover:text-white"
              >
                Open in Google Maps
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </section>

          {related.length > 0 && (
            <section aria-labelledby="related-heading">
              <h2 id="related-heading" className="mb-5 text-[25.74px] font-bold text-[#123326]">
                Similar properties nearby
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {related.map((item, index) => (
                  <PropertyCard
                    key={item.id}
                    property={item}
                    index={index}
                    onOpenDetails={(selected) =>
                      navigate(`/properties/${encodeURIComponent(selected.slug)}`, {
                        state: { returnTo: returnTo || `${location.pathname}${location.search}` },
                      })
                    }
                    onToggleFavorite={(selected) => void handleToggleFavorite(selected)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28">
          <section className="rounded-[24px] border border-[#C6E2D3] bg-white p-5 shadow-[0_12px_36px_rgba(18,51,38,0.08)] sm:p-6">
            <p className="text-[13.86px] font-bold uppercase tracking-wide text-[#52675D]">
              {property.listingPurpose === 'SALE' ? 'Asking price' : 'Rental rate'}
            </p>
            <p className="mt-1 break-words text-[29.7px] font-bold text-[#1B7A56]">
              {formatPropertyPrice(property.price, property.listingPurpose, property.rentPeriod)}
            </p>
            <div className="mt-5 space-y-3">
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#1B7A56] px-5 py-3 text-[15.84px] font-bold text-white transition hover:bg-[#123326]"
              >
                <Phone className="h-5 w-5" aria-hidden="true" />
                Call to inquire
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#1B7A56] bg-[#E7F5EE] px-5 py-3 text-[15.84px] font-bold text-[#1B7A56] transition hover:bg-[#D8EEE2]"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                WhatsApp inquiry
              </a>
              <button
                type="button"
                onClick={() => setShowInquiryForm((visible) => !visible)}
                aria-expanded={showInquiryForm}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#C6E2D3] bg-white px-5 py-3 text-[15.84px] font-bold text-[#123326] transition hover:bg-[#E7F5EE]"
              >
                <Send className="h-5 w-5 text-[#1B7A56]" aria-hidden="true" />
                {showInquiryForm ? 'Hide inquiry form' : 'Send an inquiry'}
              </button>
            </div>
            {showInquiryForm && (
              <form onSubmit={handleInquirySubmit} className="mt-5 space-y-4 border-t border-[#E7F5EE] pt-5">
                <h2 className="text-[18.81px] font-bold text-[#123326]">Ask about this property</h2>
                <label className="block text-[15.84px] font-bold text-[#123326]">
                  Your name
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#C6E2D3] bg-[#F7FBF8] px-3 text-[15.84px]"
                  />
                </label>
                <label className="block text-[15.84px] font-bold text-[#123326]">
                  Email address
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#C6E2D3] bg-[#F7FBF8] px-3 text-[15.84px]"
                  />
                </label>
                <label className="block text-[15.84px] font-bold text-[#123326]">
                  Phone number
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[#C6E2D3] bg-[#F7FBF8] px-3 text-[15.84px]"
                  />
                </label>
                <label className="block text-[15.84px] font-bold text-[#123326]">
                  Message
                  <textarea
                    required
                    rows={3}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#C6E2D3] bg-[#F7FBF8] p-3 text-[14.85px]"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-xl bg-[#E7F5EE] px-3 py-2 text-[13.86px] font-bold text-[#123326]">
                    {captchaQuestion || 'Loading check…'}
                  </span>
                  <label className="sr-only" htmlFor="property-captcha-answer">Math security answer</label>
                  <input
                    id="property-captcha-answer"
                    type="text"
                    inputMode="numeric"
                    required
                    value={captchaAnswer}
                    onChange={(event) => setCaptchaAnswer(event.target.value)}
                    placeholder="Answer"
                    className="min-h-[46px] w-24 rounded-xl border border-[#C6E2D3] bg-[#F7FBF8] px-3 text-[15.84px]"
                  />
                  <button
                    type="button"
                    onClick={() => void loadCaptcha()}
                    aria-label="Refresh math check"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6E2D3] text-[#1B7A56] hover:bg-[#E7F5EE]"
                  >
                    <RefreshCw className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                {feedback && (
                  <p
                    role="status"
                    className={`rounded-xl border px-3 py-2.5 text-[13.86px] font-bold ${
                      feedback.type === 'success'
                        ? 'border-[#1B7A56] bg-[#E7F5EE] text-[#123326]'
                        : 'border-[#D8B490] bg-[#FDF3E7] text-[#754018]'
                    }`}
                  >
                    {feedback.type === 'success' && (
                      <CheckCircle2 className="mr-1 inline h-4 w-4" aria-hidden="true" />
                    )}
                    {feedback.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[50px] w-full rounded-full bg-[#1B7A56] px-5 py-3 text-[14.85px] font-bold text-white hover:bg-[#123326] disabled:opacity-60"
                >
                  {submitting ? 'Sending inquiry…' : 'Submit inquiry'}
                </button>
              </form>
            )}
            <div className="mt-5 border-t border-[#E7F5EE] pt-4 text-[13.86px] text-[#52675D]">
              <p className="flex items-start gap-2">
                <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A56]" aria-hidden="true" />
                {FACING_LABELS[property.facingDirection]}
              </p>
              <p className="mt-2 flex items-start gap-2">
                <Ruler className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A56]" aria-hidden="true" />
                {formatSqFt(property.totalAreaSqFt)}
              </p>
              <p className="mt-2 flex items-start gap-2">
                <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[#1B7A56]" aria-hidden="true" />
                {property.landmark}
              </p>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
