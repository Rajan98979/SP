import { useEffect, useState } from 'react';
import { Maximize2, ShieldCheck } from 'lucide-react';
import { projectCmsApi } from '../services/supabaseCmsService';
import { useSEO } from '../hooks/useSEO';
import { LoadingSpinner } from '../components/LoadingSpinner';
import ImageLightbox from '../components/ImageLightbox';

const FACTORY_GALLERY = [
  { src: '/images/hero-heavy-doors.png', caption: 'Heavy-Duty Industrial Steel Double Doorset Installation' },
  { src: '/images/hero-cleanroom-doors.png', caption: 'Modular Cleanroom Corridor Flush Doorsets' },
  { src: '/images/hero-manufacturing-plant.png', caption: 'CNC Press-Brake Forming & Fabrication Floor' },
  { src: '/images/project-facility-corridor.png', caption: 'Aligned Multi-Bay Industrial Doors Installation Showcase' },
  { src: '/images/door-sliding-auto.png', caption: 'Motorized Overhead-Track Horizontal Sliding Door' },
  { src: '/images/door-acoustic.png', caption: 'High-STC Acoustic Door & Dual Compression Sealing' },
];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [lightboxItems, setLightboxItems] = useState([]);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  useSEO({
    title: 'Projects & Industrial Gallery',
    description:
      'Explore SP INDUSTRIES installation showcases, manufacturing facility photography, and verified completed industrial door projects.',
  });

  useEffect(() => {
    setLoading(true);
    projectCmsApi
      .list(filterType === 'all' ? {} : { type: filterType })
      .then((res) => setProjects(res.data || []))
      .finally(() => setLoading(false));
  }, [filterType]);

  const openLightbox = (items, index = 0) => {
    setLightboxItems(items);
    setLightboxIdx(index);
  };

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Installations & Factory Gallery
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Projects & Engineering Gallery
          </h1>
          <p className="mt-3 max-w-3xl text-steel-200 text-base">
            Verified completed client installations are displayed exclusively after administrator confirmation. Illustrative facility models are clearly badged as Demonstration Showcases.
          </p>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Project Case Showcases
            </h2>
            <div className="inline-flex rounded-lg border border-steel-200 bg-white p-1 shadow-sm">
              {[
                ['all', 'All Showcases'],
                ['verified', 'Verified Completed Projects'],
                ['demo', 'Demonstration Showcases'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilterType(key)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-bold transition ${
                    filterType === key
                      ? 'bg-navy-900 text-white'
                      : 'text-steel-600 hover:text-navy-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading project showcase..." />
          ) : projects.length === 0 ? (
            <div className="rounded-xl border border-dashed border-steel-300 bg-white p-10 text-center">
              <ShieldCheck className="mx-auto h-10 w-10 text-steel-400" />
              <h3 className="mt-3 font-display text-xl font-bold text-navy-900">
                No Verified Completed Projects Published Yet
              </h3>
              <p className="mt-1.5 max-w-xl mx-auto text-sm text-steel-600">
                SP INDUSTRIES strictly displays only genuine client-approved completed projects under this filter. Completed client case studies are published upon commissioning sign-off and partner approval.
              </p>
              <button
                type="button"
                onClick={() => setFilterType('all')}
                className="mt-4 rounded-md bg-navy-900 px-4 py-2 text-xs font-bold text-white"
              >
                View Demonstration Showcases
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((proj) => {
                const imgs = proj.images?.length ? proj.images : ['/images/project-facility-corridor.png'];
                return (
                  <article
                    key={proj._id}
                    className="overflow-hidden rounded-2xl border border-steel-200 bg-white shadow-steel flex flex-col"
                  >
                    <div
                      className="relative aspect-[16/9] cursor-pointer overflow-hidden bg-steel-200 group"
                      onClick={() =>
                        openLightbox(
                          imgs.map((src) => ({ src, caption: proj.title })),
                          0
                        )
                      }
                    >
                      <img
                        src={imgs[0]}
                        alt={proj.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute top-3 left-3 rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow ${
                          proj.isDemonstration
                            ? 'bg-navy-900/90 text-amberforge-300'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {proj.isDemonstration
                          ? 'Demonstration Showcase — Illustrative Scope'
                          : 'Verified Completed Project'}
                      </span>
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
                        <Maximize2 className="h-3.5 w-3.5" /> View Photos
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-navy-600 uppercase">
                        <span>{proj.sector}</span>
                        <span className="text-steel-500">{proj.location}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-xl font-bold text-navy-900">
                        {proj.title}
                      </h3>
                      <p className="mt-2 text-sm text-steel-600 leading-relaxed flex-1">
                        {proj.description || proj.scopeSummary}
                      </p>
                      {proj.doorTypesUsed?.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-steel-100 flex flex-wrap gap-1.5">
                          {proj.doorTypesUsed.map((dt) => (
                            <span
                              key={dt}
                              className="rounded bg-steel-100 px-2.5 py-1 text-xs font-semibold text-navy-900"
                            >
                              {dt}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Factory & Product Installation Lightbox Gallery */}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Door Manufacturing & Installation Visual Gallery
          </h2>
          <p className="mt-1 text-sm text-steel-600">
            Click any architectural render or shop-floor image below to inspect in full-screen lightbox view.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FACTORY_GALLERY.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => openLightbox(FACTORY_GALLERY, idx)}
                className="group relative overflow-hidden rounded-xl border border-steel-200 bg-white text-left shadow-sm"
              >
                <img
                  src={item.src}
                  alt={item.caption}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="p-3.5 text-xs font-semibold text-navy-900 flex items-center justify-between">
                  <span className="line-clamp-1">{item.caption}</span>
                  <Maximize2 className="h-3.5 w-3.5 shrink-0 text-steel-400 group-hover:text-navy-900" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      <ImageLightbox
        images={lightboxItems}
        currentIndex={lightboxIdx}
        onClose={() => setLightboxItems([])}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}
