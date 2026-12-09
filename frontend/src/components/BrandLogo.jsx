export default function BrandLogo({ variant = 'dark', showSubtitle = true, size = 'md' }) {
  const isLight = variant === 'light';
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-md border ${
          isLight
            ? 'border-steel-400/50 bg-navy-800 shadow-inner'
            : 'border-navy-700/20 bg-navy-900 shadow-sm'
        }`}
      >
        <svg viewBox="0 0 48 48" className="h-7 w-7" fill="none" aria-hidden="true">
          {/* Outer Structural Portal Frame */}
          <rect x="6" y="6" width="36" height="36" rx="2" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Twin Industrial Door Leaves */}
          <rect x="10" y="10" width="12.5" height="28" fill="#1C3F70" stroke="#CBD5E1" strokeWidth="1.2" />
          <rect x="25.5" y="10" width="12.5" height="28" fill="#1C3F70" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Vision Panels */}
          <rect x="13.5" y="14" width="5.5" height="10" fill="#38BDF8" fillOpacity="0.45" stroke="#E2E8F0" strokeWidth="1" />
          <rect x="29" y="14" width="5.5" height="10" fill="#38BDF8" fillOpacity="0.45" stroke="#E2E8F0" strokeWidth="1" />
          {/* Kickplates & Hardware Bars */}
          <line x1="12" y1="28.5" x2="20.5" y2="28.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <line x1="27.5" y1="28.5" x2="36" y2="28.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
          <rect x="11" y="33" width="10.5" height="4" fill="#94A3B8" fillOpacity="0.7" />
          <rect x="26.5" y="33" width="10.5" height="4" fill="#94A3B8" fillOpacity="0.7" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`font-display text-lg sm:text-xl font-extrabold tracking-wider uppercase ${
            isLight ? 'text-white' : 'text-navy-900'
          }`}
        >
          SP <span className={isLight ? 'text-steel-300' : 'text-navy-600'}>INDUSTRIES</span>
        </div>
        {showSubtitle && (
          <div
            className={`text-[10px] font-semibold tracking-[0.16em] uppercase ${
              isLight ? 'text-steel-400' : 'text-steel-500'
            }`}
          >
            Heavy Doors & Industrial Solutions
          </div>
        )}
      </div>
    </div>
  );
}
