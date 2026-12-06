import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Heart, MapPin, Phone } from 'lucide-react';
import type { PropertyItem } from '../types';
import {
  FACING_LABELS,
  PROPERTY_TYPE_LABELS,
  formatLocationLine,
  formatPropertyPrice,
  formatSqFt,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: PropertyItem;
  index: number;
  onOpenDetails: (property: PropertyItem) => void;
  onToggleFavorite: (property: PropertyItem) => void;
}

export function PropertyCard({
  property,
  index,
  onOpenDetails,
  onToggleFavorite,
}: PropertyCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const coverImage = property.images[0];
  const imageSrc = coverImage?.thumbnailUrl || coverImage?.imageUrl || '/images/plot-bama.svg';
  const imageAlt = coverImage?.altText || `${property.title} in ${property.location.locality}`;
  const cardSurfaces = ['bg-[#E7F5EE]', 'bg-[#E6F4F1]', 'bg-[#FDF3E7]'];

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.4,
        delay: shouldReduceMotion ? 0 : Math.min(index * 0.06, 0.28),
        ease: 'easeOut',
      }}
      className={`group flex flex-col justify-between rounded-[30px] border border-[#C6E2D3] ${cardSurfaces[index % cardSurfaces.length]} p-4 shadow-[0_8px_24px_rgba(18,51,38,0.06)] transition-shadow duration-300 hover:shadow-[0_20px_40px_rgba(18,51,38,0.14)] sm:p-5`}
    >
      <div>
        {/* Image Container */}
        <div className="relative overflow-hidden rounded-[24px] bg-white/70 p-1.5">
          <button
            type="button"
            onClick={() => onOpenDetails(property)}
            className="block w-full text-left focus-visible:outline-none"
            aria-label={`View details for ${property.title}`}
          >
            <div className="h-[240px] w-full overflow-hidden rounded-[19px] sm:h-[265px]">
              <SafeImage
                src={imageSrc}
                alt={imageAlt}
                className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:saturate-[1.12]"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#123326]/80 via-[#123326]/15 to-[#123326]/30"
              aria-hidden="true"
            />
          </button>

          {/* Top Badges + Favorite Button */}
          <div className="pointer-events-none absolute top-3 left-3 right-3 flex flex-wrap items-start justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <span
                className={`inline-flex items-center rounded-full px-3.5 py-1.5 text-[14px] font-bold shadow-sm ${
                  property.isFeatured
                    ? 'bg-[#BFE8CF] text-[#123326]'
                    : 'bg-[#F7FBF8]/95 text-[#123326]'
                }`}
              >
                {property.isFeatured ? 'Featured' : 'New listing'}
              </span>
              <span className="inline-flex items-center rounded-full bg-[#1B7A56]/95 px-3.5 py-1.5 text-[14px] font-bold text-white shadow-sm">
                {property.listingPurpose === 'SALE' ? 'For Sale' : 'For Rent'}
              </span>
              {property.publicationStatus === 'PUBLISHED' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F5EE]/95 px-3 py-1.5 text-[14px] font-bold text-[#1B7A56] shadow-sm">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Admin approved
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(property)}
              aria-label={
                property.isFavorited
                  ? `Remove ${property.title} from saved properties`
                  : `Save ${property.title} to favorites`
              }
              aria-pressed={property.isFavorited}
              className={`pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border shadow-sm transition-colors ${
                property.isFavorited
                  ? 'border-[#1B7A56] bg-[#1B7A56] text-white'
                  : 'border-white/60 bg-[#F7FBF8]/90 text-[#123326] hover:bg-white'
              }`}
            >
              <Heart
                className={`h-5 w-5 ${property.isFavorited ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Bottom Area Overlay */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-[#123326]/85 px-3.5 py-1.5 text-[14px] font-bold text-white backdrop-blur-sm">
              {formatSqFt(property.totalAreaSqFt)}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#F7FBF8]/90 px-3 py-1 text-[14px] font-medium text-[#123326]">
              {FACING_LABELS[property.facingDirection]}
            </span>
          </div>
        </div>

        {/* Title, Location, Price */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => onOpenDetails(property)}
            className="block w-full text-left"
          >
            <h3 className="text-[18.81px] sm:text-[19.8px] font-bold leading-snug text-[#123326] transition-colors group-hover:text-[#1B7A56] break-words">
              {property.title}
            </h3>
          </button>

          <p className="flex items-start gap-2 text-[14px] text-[#52675D]">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#1B7A56]" aria-hidden="true" />
            <span className="break-words">
              {formatLocationLine(property.location.locality, property.location.city)}
            </span>
          </p>

          <p className="text-[23.76px] sm:text-[25.74px] font-bold leading-tight text-[#1B7A56] break-words">
            {formatPropertyPrice(property.price, property.listingPurpose, property.rentPeriod)}
          </p>
        </div>
      </div>

      {/* Bottom Action Row */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E7F5EE] pt-4">
        <span className="inline-flex items-center rounded-full bg-[#E7F5EE] px-3.5 py-1.5 text-[14px] font-bold text-[#123326]">
          {PROPERTY_TYPE_LABELS[property.propertyType]}
        </span>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:+914522530100"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#E6F4F1] px-4 py-2 text-[14px] font-bold text-[#1B7A56] transition hover:bg-[#1B7A56] hover:text-white active:scale-[0.98]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call Now</span>
          </a>

          <button
            type="button"
            onClick={() => onOpenDetails(property)}
            aria-label={`Quick view ${property.title}`}
            title="Quick view details"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6E2D3] bg-[#F7FBF8] text-[#123326] transition hover:bg-[#1B7A56] hover:text-white hover:border-[#1B7A56] active:scale-[0.96]"
          >
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
