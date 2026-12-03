import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw, RotateCcw, Sparkles } from 'lucide-react';
import type { PaginationMeta, PropertyItem, SearchFilters } from '../types';
import { PROPERTY_TYPE_LABELS } from '../utils/format';
import { PropertyCard } from './PropertyCard';

interface PropertyListingsSectionProps {
  items: PropertyItem[];
  pagination: PaginationMeta;
  filters: SearchFilters;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onToggleFeaturedView: () => void;
  onSortChange: (sort: SearchFilters['sort']) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onOpenDetails: (property: PropertyItem) => void;
  onToggleFavorite: (property: PropertyItem) => void;
}

export function PropertyListingsSection({
  items,
  pagination,
  filters,
  loading,
  error,
  onRetry,
  onToggleFeaturedView,
  onSortChange,
  onPageChange,
  onClearFilters,
  onOpenDetails,
  onToggleFavorite,
}: PropertyListingsSectionProps) {
  const hasActiveFilters =
    Boolean(filters.type) ||
    Boolean(filters.location.trim()) ||
    Boolean(filters.minPrice) ||
    Boolean(filters.maxPrice) ||
    filters.featuredOnly;

  return (
    <section
      id="listings-section"
      aria-labelledby="collection-heading"
      className="scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 pt-14 pb-8 sm:pt-20 sm:pb-12"
    >
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
        <div className="max-w-2xl space-y-3">
          <p className="text-[13.86px] font-bold tracking-wide text-[#1B7A56] uppercase">
            THE LANDNEST COLLECTION
          </p>
          <h2
            id="collection-heading"
            className="text-[29.7px] sm:text-[35.64px] lg:text-[39.6px] font-bold leading-tight text-[#123326]"
          >
            Find a place to put down roots.
          </h2>
          <p className="text-[15.84px] sm:text-[16.83px] leading-relaxed text-[#52675D]">
            Great locations. Genuine opportunities. A place for your every dream.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            type="button"
            onClick={onToggleFeaturedView}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border px-6 py-2.5 text-[15.84px] font-bold transition ${
              filters.featuredOnly
                ? 'border-[#1B7A56] bg-[#1B7A56] text-white hover:bg-[#0F766E]'
                : 'border-[#1B7A56] bg-[#E7F5EE] text-[#1B7A56] hover:bg-[#E6F4F1]'
            }`}
          >
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{filters.featuredOnly ? 'View All Properties' : 'Show Featured'}</span>
          </button>

          <div>
            <label htmlFor="sort-properties" className="sr-only">
              Sort properties
            </label>
            <select
              id="sort-properties"
              value={filters.sort}
              onChange={(e) => onSortChange(e.target.value as SearchFilters['sort'])}
              className="min-h-[48px] w-full sm:w-auto rounded-full border border-[#C6E2D3] bg-white px-5 py-2.5 text-[13.86px] sm:text-[15.84px] font-bold text-[#123326]"
            >
              <option value="newest">Sort: Featured &amp; Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="area_desc">Area: Largest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count & Active Filters Bar */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C6E2D3] bg-[#E7F5EE]/70 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2 text-[13.86px] sm:text-[15.84px] text-[#123326]">
          <span className="font-bold">
            {loading
              ? 'Loading properties...'
              : `${pagination.total} ${pagination.total === 1 ? 'property' : 'properties'} matched`}
          </span>
          <span className="text-[#52675D]">
            ({filters.purpose === 'SALE' ? 'For Sale' : 'For Rent'}
            {filters.type ? ` • ${PROPERTY_TYPE_LABELS[filters.type]}` : ''}
            {filters.location ? ` • ${filters.location}` : ''}
            {filters.featuredOnly ? ' • Featured' : ''})
          </span>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C6E2D3] bg-white px-4 py-1.5 text-[13.86px] font-bold text-[#1B7A56] transition hover:bg-[#F7FBF8]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>

      {/* Network Error State */}
      {error && !loading && (
        <div
          role="alert"
          className="rounded-[28px] border border-[#D8B490] bg-[#FDF3E7] p-8 text-center space-y-4"
        >
          <AlertCircle className="mx-auto h-10 w-10 text-[#8A4A18]" aria-hidden="true" />
          <h3 className="text-[19.8px] font-bold text-[#123326]">
            Unable to load properties right now
          </h3>
          <p className="text-[15.84px] text-[#52675D] max-w-xl mx-auto">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#1B7A56] px-6 py-3 text-[15.84px] font-bold text-white hover:bg-[#0F766E]"
          >
            <RefreshCw className="h-5 w-5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Loading Skeletons */}
      {loading && (
        <div
          aria-busy="true"
          aria-label="Loading properties"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
        >
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-[28px] border border-[#C6E2D3] bg-white p-5 space-y-4 animate-pulse"
            >
              <div className="h-[250px] w-full rounded-[20px] bg-[#E7F5EE]" />
              <div className="h-7 w-3/4 rounded-xl bg-[#E7F5EE]" />
              <div className="h-5 w-1/2 rounded-xl bg-[#E6F4F1]" />
              <div className="h-9 w-2/5 rounded-xl bg-[#E7F5EE]" />
              <div className="h-11 w-full rounded-full bg-[#E6F4F1]" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && items.length === 0 && (
        <div className="rounded-[28px] border border-[#C6E2D3] bg-white p-8 sm:p-12 text-center space-y-4">
          <h3 className="text-[19.8px] sm:text-[23.76px] font-bold text-[#123326]">
            No matching properties found
          </h3>
          <p className="mx-auto max-w-xl text-[15.84px] sm:text-[16.83px] text-[#52675D]">
            Try broadening your price range, clearing the locality filter, or switching between Buy
            and Rent listings.
          </p>
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-[#1B7A56] px-7 py-3 text-[15.84px] font-bold text-white hover:bg-[#0F766E]"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}

      {/* Property Cards Grid */}
      {!loading && !error && items.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {items.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                index={index}
                onOpenDetails={onOpenDetails}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>

          <p className="mt-6 text-[13.86px] text-[#52675D]">
            Note: Listings marked as sample/demo data are illustrative examples for Madurai
            localities. Verify original documents independently before purchase or lease.
          </p>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <nav
              aria-label="Property pagination"
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => onPageChange(pagination.page - 1)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#C6E2D3] bg-white px-5 py-2 text-[13.86px] sm:text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE] disabled:opacity-45"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <span className="px-3 text-[13.86px] sm:text-[15.84px] font-bold text-[#123326]">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => onPageChange(pagination.page + 1)}
                className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#C6E2D3] bg-white px-5 py-2 text-[13.86px] sm:text-[15.84px] font-bold text-[#123326] hover:bg-[#E7F5EE] disabled:opacity-45"
              >
                <span>Next</span>
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
