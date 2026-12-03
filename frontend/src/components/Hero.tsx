import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface HeroProps {
  propertyCount: number;
  destinationCount: number;
  onFindNewLand: () => void;
}

export function Hero({ propertyCount, destinationCount, onFindNewLand }: HeroProps) {
  const shouldReduceMotion = useReducedMotion();

  const statsBlock = (
    <div className="grid grid-cols-2 gap-3 rounded-[24px] bg-gradient-to-r from-[#E7F5EE] via-[#E6F4F1] to-[#FDF3E7] p-4 sm:grid-cols-3 sm:gap-5 sm:p-5">
      <div className="p-1">
        <p className="text-[23.76px] font-bold leading-tight text-[#1B7A56] sm:text-[25.74px]">
          {propertyCount}+
        </p>
        <p className="mt-1 text-[12.87px] text-[#52675D] sm:text-[13.86px]">Curated properties</p>
      </div>
      <div className="p-1">
        <p className="text-[23.76px] font-bold leading-tight text-[#0F766E] sm:text-[25.74px]">
          {destinationCount}
        </p>
        <p className="mt-1 text-[12.87px] text-[#52675D] sm:text-[13.86px]">Local destinations</p>
      </div>
      <div className="col-span-2 p-1 sm:col-span-1">
        <p className="text-[23.76px] font-bold leading-tight text-[#1B7A56] sm:text-[25.74px]">1:1</p>
        <p className="mt-1 text-[12.87px] text-[#52675D] sm:text-[13.86px]">Personal guidance</p>
      </div>
    </div>
  );

  const heroVisual = (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/70 p-3 shadow-[0_24px_70px_rgba(18,51,38,0.12)] sm:rounded-[40px] sm:p-4"
    >
      <div className="relative grid h-[310px] grid-cols-[1.25fr_0.85fr] grid-rows-2 gap-2.5 sm:h-[390px] sm:gap-3 lg:h-[500px]">
        <div className="relative row-span-2 min-w-0 overflow-hidden rounded-tl-[28px] rounded-bl-[28px] rounded-tr-xl rounded-br-xl bg-[#E7F5EE] sm:rounded-tl-[34px] sm:rounded-bl-[34px]">
          <SafeImage
            src="/images/hero-madurai.svg"
            alt="Lush green fields, coconut palms, and distant hills in the Madurai countryside"
            eager
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#123326]/55 via-transparent to-transparent" />
          <span className="absolute bottom-3 left-3 right-3 rounded-full bg-white/90 px-3 py-2 text-center text-[10.89px] font-bold leading-snug text-[#123326] shadow-sm backdrop-blur-sm sm:bottom-5 sm:left-5 sm:right-auto sm:px-4 sm:text-[12.87px]">
            Madurai &amp; surrounding green corridors
          </span>
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-2xl bg-white/95 p-2.5 shadow-lg sm:left-5 sm:top-5 sm:gap-3 sm:p-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F5EE] text-[#0F766E] sm:h-10 sm:w-10">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-[10.89px] font-bold leading-tight text-[#123326] sm:text-[12.87px]">
              Local care
              <br />
              you can trust
            </span>
          </div>
        </div>
        <div className="min-w-0 overflow-hidden rounded-tr-[28px] rounded-br-xl rounded-tl-xl bg-[#E6F4F1] sm:rounded-tr-[34px]">
          <SafeImage
            src="/images/agri-palm-grove.svg"
            alt="Palm grove and green agricultural land"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-col justify-between overflow-hidden rounded-br-[28px] rounded-bl-xl rounded-tr-xl bg-[#FDF3E7] p-3 sm:rounded-br-[34px] sm:p-5">
          <span className="text-[9.9px] font-bold uppercase tracking-[0.12em] text-[#0F766E] sm:text-[11.88px]">
            Rooted in Madurai
          </span>
          <div>
            <p className="text-[15.84px] font-bold leading-tight text-[#123326] sm:text-[22.77px]">
              Room to grow.
            </p>
            <p className="mt-1 text-[9.9px] leading-snug text-[#52675D] sm:text-[12.87px]">
              Find a place for what comes next.
            </p>
          </div>
          <div className="flex -space-x-2">
            <span className="h-6 w-6 rounded-full border-2 border-[#FDF3E7] bg-[#3B9E6D] sm:h-8 sm:w-8" />
            <span className="h-6 w-6 rounded-full border-2 border-[#FDF3E7] bg-[#0F766E] sm:h-8 sm:w-8" />
            <span className="h-6 w-6 rounded-full border-2 border-[#FDF3E7] bg-[#1B7A56] sm:h-8 sm:w-8" />
            <span className="ml-1 self-center text-[9.9px] font-bold text-[#123326] sm:text-[11.88px]">
              Made for your next chapter
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-br from-[#E7F5EE] via-[#F7FBF8] to-[#E6F4F1] pt-8 pb-8 sm:pt-12 sm:pb-12 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-center gap-8 lg:gap-12">
          {/* Left Content Column */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <div>
              <span className="inline-block rounded-full bg-[#E7F5EE] border border-[#C6E2D3] px-4 py-2 text-[13.86px] font-bold tracking-wide text-[#1B7A56]">
                ROOTED IN NATURE. BUILT FOR YOU.
              </span>
            </div>

            <h1 className="font-bold tracking-tight text-[#123326] leading-[1.12] text-[clamp(29.7px,4.158vw,57.42px)] break-words">
              A little land.
              <br />A world of{' '}
              <span className="relative inline-block bg-gradient-to-r from-[#1B7A56] to-[#0F766E] bg-clip-text text-transparent">
                possibilities.
                <svg
                  viewBox="0 0 280 20"
                  fill="none"
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 w-full h-4 text-[#3B9E6D]"
                  preserveAspectRatio="none"
                >
                  <motion.path
                    d="M4 14 C75 4, 195 3, 276 13"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1"
                    initial={{ strokeDashoffset: shouldReduceMotion ? 0 : 1 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.85,
                      delay: shouldReduceMotion ? 0 : 0.25,
                      ease: 'easeOut',
                    }}
                  />
                </svg>
              </span>
            </h1>

            <p className="max-w-xl text-[16.83px] sm:text-[17.82px] leading-relaxed text-[#52675D]">
              Discover handpicked lands, plots, and properties in and around Madurai. The right
              place. The right price. A fresh start.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onFindNewLand}
                className="inline-flex min-h-[56px] w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#1B7A56] px-8 py-4 text-[15.84px] sm:text-[16.83px] font-bold text-white shadow-md transition hover:bg-[#0F766E] active:scale-[0.98]"
              >
                <span>Find New Land</span>
                <ArrowUpRight className="h-6 w-6" aria-hidden="true" />
              </button>

              <p className="inline-flex items-center justify-center sm:justify-start gap-2 text-[13.86px] sm:text-[15.84px] font-bold text-[#123326]">
                <ShieldCheck className="h-5 w-5 text-[#1B7A56] shrink-0" aria-hidden="true" />
                <span>Your trust. Our foundation.</span>
              </p>
            </div>

            {/* Mobile Image placed before statistics per mobile spec */}
            <div className="block lg:hidden pt-2">{heroVisual}</div>

            {/* Statistics */}
            {statsBlock}
          </motion.div>

          {/* Desktop Right Visual Column */}
          <div className="hidden lg:block lg:col-span-6">{heroVisual}</div>
        </div>
      </div>
    </section>
  );
}
