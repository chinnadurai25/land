import React, { useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import type { ListingPurpose, LocationItem, PropertyType, SearchFilters } from '../types';
import { PROPERTY_TYPE_LABELS } from '../utils/format';

interface SearchSectionProps {
  filters: SearchFilters;
  locations: LocationItem[];
  highlighted: boolean;
  locationInputRef: React.RefObject<HTMLInputElement>;
  onSearch: (nextFilters: SearchFilters) => void;
  onPopularLocationClick: (locality: string) => void;
}

const POPULAR_LOCATIONS = ['Othakadai', 'Kadachanendhal', 'Alanganallur', 'Thirumangalam'];

export function SearchSection({
  filters,
  locations,
  highlighted,
  locationInputRef,
  onSearch,
  onPopularLocationClick,
}: SearchSectionProps) {
  const [draft, setDraft] = useState<SearchFilters>(filters);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Sync draft when external filter changes (e.g. header Buy/Rent click or footer location click)
  React.useEffect(() => {
    setDraft(filters);
    setPriceError(null);
  }, [filters]);

  const handlePurposeChange = (purpose: ListingPurpose) => {
    const updated = { ...draft, purpose, page: 1 };
    setDraft(updated);
    onSearch(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = draft.minPrice ? Number(draft.minPrice) : null;
    const maxVal = draft.maxPrice ? Number(draft.maxPrice) : null;

    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      setPriceError('Minimum price cannot exceed maximum price.');
      return;
    }

    setPriceError(null);
    setShowSuggestions(false);
    onSearch({ ...draft, page: 1 });
  };

  const filteredSuggestions = locations.filter((loc) =>
    !draft.location.trim()
      ? true
      : loc.locality.toLowerCase().includes(draft.location.trim().toLowerCase())
  );

  return (
    <section aria-label="Property search" className="relative z-20 mx-auto max-w-7xl px-4 sm:px-6">
      <div className="lg:-mt-14">
        <form
          id="property-search-card"
          onSubmit={handleSubmit}
          className={`rounded-[28px] border border-[#C6E2D3] bg-white p-5 shadow-[0_20px_60px_rgba(18,51,38,0.10)] sm:rounded-[32px] sm:p-8 lg:p-9 transition-all duration-300 ${
            highlighted ? 'ring-4 ring-[#1B7A56]/40 border-[#1B7A56]' : ''
          }`}
        >
          <div className="mb-6 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[12.87px] font-bold uppercase tracking-[0.13em] text-[#0F766E]">
                FIND YOUR PLACE
              </p>
              <h2 className="mt-1 text-[23.76px] font-bold leading-tight text-[#123326] sm:text-[29.7px]">
                Your next chapter starts here.
              </h2>
              <p className="mt-1 text-[14.85px] text-[#52675D] sm:text-[15.84px]">
                A few details. A world of possibilities.
              </p>
            </div>
            <div
              role="tablist"
              aria-label="Listing purpose"
              className="inline-flex w-fit rounded-full border border-[#C6E2D3] bg-[#E7F5EE] p-1"
            >
              {(['SALE', 'RENT'] as ListingPurpose[]).map((purpose) => {
                const active = draft.purpose === purpose;
                const label = purpose === 'SALE' ? 'BUY' : 'RENT';
                return (
                  <button
                    key={purpose}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handlePurposeChange(purpose)}
                    className={`min-h-[44px] min-w-[88px] rounded-full px-5 py-2 text-[14.85px] font-bold transition-colors sm:min-w-[104px] ${
                      active
                        ? 'bg-[#1B7A56] text-white shadow-sm'
                        : 'text-[#123326] hover:bg-white/80'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            {/* Property Type */}
            <div className="lg:col-span-3">
              <label
                htmlFor="search-property-type"
                className="block mb-2 text-[15.84px] font-bold text-[#123326]"
              >
                Type of Property
              </label>
              <select
                id="search-property-type"
                value={draft.type}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    type: e.target.value as PropertyType | '',
                  }))
                }
                className="min-h-[56px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] px-4 text-[15.84px] sm:text-[16.83px] text-[#123326]"
              >
                <option value="">All property types</option>
                {(Object.keys(PROPERTY_TYPE_LABELS) as PropertyType[]).map((key) => (
                  <option key={key} value={key}>
                    {PROPERTY_TYPE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            {/* Area / Location */}
            <div className="relative lg:col-span-3">
              <label
                htmlFor="search-location"
                className="block mb-2 text-[15.84px] font-bold text-[#123326]"
              >
                Choose Area / Location
              </label>
              <div className="relative">
                <input
                  ref={locationInputRef}
                  id="search-location"
                  type="text"
                  value={draft.location}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
                  onChange={(e) => {
                    setDraft((prev) => ({ ...prev, location: e.target.value }));
                    setShowSuggestions(true);
                  }}
                  placeholder="e.g. Othakadai"
                  autoComplete="off"
                  className="min-h-[56px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] pl-4 pr-11 text-[15.84px] sm:text-[16.83px] text-[#123326] placeholder:text-[#52675D]/70"
                />
                {draft.location && (
                  <button
                    type="button"
                    aria-label="Clear location"
                    onClick={() => setDraft((prev) => ({ ...prev, location: '' }))}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full text-[#52675D] hover:bg-[#E7F5EE]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {showSuggestions && filteredSuggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Suggested locations"
                  className="absolute left-0 right-0 top-full z-30 mt-2 max-h-56 overflow-y-auto rounded-2xl border border-[#C6E2D3] bg-white p-1.5 shadow-xl"
                >
                  {filteredSuggestions.map((loc) => (
                    <li key={loc.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setDraft((prev) => ({ ...prev, location: loc.locality }));
                          setShowSuggestions(false);
                        }}
                        className="flex min-h-[44px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-[15.84px] text-[#123326] hover:bg-[#E7F5EE]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#1B7A56]" aria-hidden="true" />
                          <span>{loc.locality}</span>
                        </span>
                        {typeof loc.publishedCount === 'number' && (
                          <span className="text-[13.86px] text-[#52675D]">{loc.publishedCount}</span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Price From */}
            <div className="lg:col-span-2">
              <label
                htmlFor="search-min-price"
                className="block mb-2 text-[15.84px] font-bold text-[#123326]"
              >
                Price From (₹)
              </label>
              <input
                id="search-min-price"
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.minPrice}
                onChange={(e) => {
                  setPriceError(null);
                  setDraft((prev) => ({ ...prev, minPrice: e.target.value }));
                }}
                placeholder="Min ₹"
                className="min-h-[56px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] px-4 text-[15.84px] sm:text-[16.83px] text-[#123326] placeholder:text-[#52675D]/70"
              />
            </div>

            {/* Price To */}
            <div className="lg:col-span-2">
              <label
                htmlFor="search-max-price"
                className="block mb-2 text-[15.84px] font-bold text-[#123326]"
              >
                Price To (₹)
              </label>
              <input
                id="search-max-price"
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.maxPrice}
                onChange={(e) => {
                  setPriceError(null);
                  setDraft((prev) => ({ ...prev, maxPrice: e.target.value }));
                }}
                placeholder="Max ₹"
                className="min-h-[56px] w-full rounded-2xl border border-[#C6E2D3] bg-[#F7FBF8] px-4 text-[15.84px] sm:text-[16.83px] text-[#123326] placeholder:text-[#52675D]/70"
              />
            </div>

            {/* Search Button */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-[#1B7A56] px-6 py-3.5 text-[15.84px] sm:text-[16.83px] font-bold text-white shadow-sm transition hover:bg-[#0F766E] active:scale-[0.98]"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
                <span>Search</span>
              </button>
            </div>
          </div>

          {priceError && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#D8B490] bg-[#FDF3E7] px-4 py-3 text-[13.86px] font-bold text-[#8A4A18]"
            >
              {priceError}
            </p>
          )}
        </form>

        {/* Popular Locations Row */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <span className="text-[13.86px] font-bold text-[#52675D] mr-1">Popular in Madurai:</span>
          {POPULAR_LOCATIONS.map((loc) => {
            const isSelected = filters.location.toLowerCase() === loc.toLowerCase();
            return (
              <button
                key={loc}
                type="button"
                onClick={() => onPopularLocationClick(loc)}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-[13.86px] font-bold transition-colors ${
                  isSelected
                    ? 'border-[#1B7A56] bg-[#1B7A56] text-white'
                    : 'border-[#C6E2D3] bg-[#E7F5EE] text-[#123326] hover:bg-[#E6F4F1]'
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loc}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
