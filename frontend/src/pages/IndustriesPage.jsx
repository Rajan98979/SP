import { Link, useOutletContext } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Car,
  Cog,
  Factory,
  FlaskConical,
  HardHat,
  HeartPulse,
  Package,
  Utensils,
} from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

const INDUSTRIES = [
  {
    name: 'Pharmaceutical',
    icon: FlaskConical,
    recommendedCategory: 'cleanroom-doors',
    summary:
      'Flush double-glazed doorsets with zero-ledge hygiene profiles, silicone perimeter air sealing, and dual-door electromagnetic interlocks for GMP production suites.',
    doors: ['Cleanroom Doors', 'Hermetic Doors', 'Fire-Rated Doors'],
  },
  {
    name: 'Manufacturing',
    icon: Factory,
    recommendedCategory: 'heavy-duty-industrial-doors',
    summary:
      'High-impact reinforced double steel doors and crane-way portals designed to handle continuous plant traffic, material carts, and industrial wear.',
    doors: ['Heavy Duty Industrial Doors', 'Industrial Steel Doors', 'Customized Heavy Doors'],
  },
  {
    name: 'Healthcare',
    icon: HeartPulse,
    recommendedCategory: 'cleanroom-doors',
    summary:
      'Hygienic stainless steel and antimicrobial powder-coated doorsets for sterile corridors, diagnostic wings, laboratories, and isolation rooms.',
    doors: ['Cleanroom Doors', 'Automatic Industrial Doors', 'Special-Purpose Industrial Doors'],
  },
  {
    name: 'Automotive',
    icon: Car,
    recommendedCategory: 'sliding-industrial-doors',
    summary:
      'Wide-span motorized sliding doors for assembly bays, paint shop enclosures, and high-STC acoustic barriers for dyno and engine test cells.',
    doors: ['Sliding Industrial Doors', 'Acoustic Doors', 'Heavy Duty Industrial Doors'],
  },
  {
    name: 'Food Processing',
    icon: Utensils,
    recommendedCategory: 'special-purpose-industrial-doors',
    summary:
      'Corrosion-resistant SS304/SS316 washdown doors, PUF-insulated cold-zone barriers, and automated high-cycle food safety partition doors.',
    doors: ['Special-Purpose Industrial Doors', 'Automatic Industrial Doors', 'Cleanroom Doors'],
  },
  {
    name: 'Warehousing',
    icon: Package,
    recommendedCategory: 'sliding-industrial-doors',
    summary:
      'Heavy-gauge overhead track sliding portals, loading bay security doorsets, and reinforced forklift corridor access barriers.',
    doors: ['Sliding Industrial Doors', 'Security Doors', 'Heavy Duty Industrial Doors'],
  },
  {
    name: 'Construction',
    icon: HardHat,
    recommendedCategory: 'fire-rated-doors',
    summary:
      'Engineered steel fire-barrier doors, stairwell emergency egress doors with panic bars, and service shaft utility doors for commercial complexes.',
    doors: ['Fire-Rated Doors', 'Industrial Steel Doors', 'Security Doors'],
  },
  {
    name: 'Engineering',
    icon: Cog,
    recommendedCategory: 'customized-heavy-doors',
    summary:
      'Bespoke oversized structural steel frames, substation transformer portals, turbine hall acoustic doors, and split Dutch maintenance access.',
    doors: ['Customized Heavy Doors', 'Acoustic Doors', 'Security Doors'],
  },
  {
    name: 'Commercial & Industrial Facilities',
    icon: Building2,
    recommendedCategory: 'industrial-steel-doors',
    summary:
      'Durable flush steel doorsets, electrical room louvered doors, and high-security multi-bolt control-center portals.',
    doors: ['Industrial Steel Doors', 'Security Doors', 'Automatic Industrial Doors'],
  },
];

export default function IndustriesPage() {
  const { openQuoteModal } = useOutletContext();

  useSEO({
    title: 'Industries We Serve',
    description:
      'Industrial door solutions engineered for pharmaceutical, manufacturing, healthcare, automotive, food processing, warehousing, construction, and engineering facilities.',
  });

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Sector-Specific Engineering
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Industries We Serve
          </h1>
          <p className="mt-3 max-w-2xl text-steel-200 text-base">
            Every industrial sector faces distinct hygiene, acoustic, fire-safety, and material-flow demands. Explore tailored heavy door configurations by sector.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.name}
                className="flex flex-col justify-between rounded-2xl border border-steel-200 bg-white p-7 shadow-steel transition hover:border-navy-700/40"
              >
                <div>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amberforge-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">{ind.name}</h2>
                  <p className="mt-2.5 text-sm text-steel-600 leading-relaxed">{ind.summary}</p>

                  <div className="mt-5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-steel-400">
                      Recommended Door Systems
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {ind.doors.map((d) => (
                        <span
                          key={d}
                          className="rounded bg-steel-100 px-2.5 py-1 text-xs font-semibold text-navy-900"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-steel-100 flex items-center justify-between gap-2">
                  <Link
                    to={`/products?category=${ind.recommendedCategory}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-800 hover:text-amberforge-600"
                  >
                    View Door Category <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openQuoteModal({ name: `${ind.name} Door Package` })}
                    className="text-xs font-bold text-amberforge-600 hover:underline"
                  >
                    Sector Quote
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
