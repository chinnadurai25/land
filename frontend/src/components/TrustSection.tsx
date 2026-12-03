import { Compass, Handshake, ShieldCheck } from 'lucide-react';

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'A foundation of trust',
    description: 'Transparent details. No hidden surprises.',
  },
  {
    icon: Compass,
    title: 'Local roots. Better choices.',
    description: 'Handpicked locations with real potential.',
  },
  {
    icon: Handshake,
    title: 'With you, all the way',
    description: 'From your first search to your fresh start.',
  },
];

export function TrustSection() {
  return (
    <section aria-labelledby="trust-heading" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-[32px] border border-[#C6E2D3] bg-gradient-to-br from-[#E7F5EE] via-[#E6F4F1] to-[#FDF3E7] px-6 py-10 sm:px-10 sm:py-14">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-[13.86px] font-bold tracking-wide text-[#1B7A56] uppercase">
            WHY LANDNEST
          </p>
          <h2
            id="trust-heading"
            className="mt-2 text-[29.7px] sm:text-[35.64px] lg:text-[39.6px] font-bold leading-tight text-[#123326]"
          >
            Built on clarity and local care.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className={`rounded-[24px] border border-[#C6E2D3] p-6 shadow-sm sm:p-7 ${
                  index === 1 ? 'bg-[#FDF3E7]' : index === 2 ? 'bg-[#E6F4F1]' : 'bg-white/90'
                }`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F4F1] text-[#1B7A56]">
                  <Icon className="h-8 w-8" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-[18.81px] sm:text-[19.8px] font-bold text-[#123326]">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-[15.84px] sm:text-[16.83px] leading-relaxed text-[#52675D]">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
