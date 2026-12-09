import { Award, CheckCircle2, ClipboardCheck, FileDown, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useSettings } from '../hooks/useSettings';
import { useSEO } from '../hooks/useSEO';

const QA_STAGES = [
  {
    stage: '01 / Material Verification',
    title: 'Sheet Gauge & Infill Inspection',
    desc: 'Incoming galvanized steel (GI), stainless steel (SS304/316), mineral wool, and honeycomb cores undergo thickness and density checks before release to cutting.',
  },
  {
    stage: '02 / Dimensional Accuracy',
    title: 'CNC Tolerance & Squareness Audit',
    desc: 'Laser-cut skins, lock pockets, and pressed frame rebates are verified for diagonal alignment, corner miter flushness, and stiffener spacing.',
  },
  {
    stage: '03 / Finish Integrity',
    title: 'Coating Thickness & Adhesion Check',
    desc: 'Multi-stage pre-treatment and powder-coated doorsets are inspected for uniform micron thickness, cure hardness, and clean surface finish.',
  },
  {
    stage: '04 / Pre-Dispatch Validation',
    title: 'Dry Fitment & Hardware Actuation',
    desc: 'Hinges, panic bars, door closers, drop seals, and automated drive units are pre-tested prior to protective packaging and dispatch.',
  },
];

export default function QualityPage() {
  const { settings } = useSettings();

  useSEO({
    title: 'Quality & Certifications',
    description:
      'Quality assurance workflows, manufacturing inspection standards, safety commitment, and verified certification documents at SP INDUSTRIES.',
  });

  const verifiedCerts = (settings.certifications || []).filter((c) => c.isVerified);
  const verifiedAwards = (settings.awards || []).filter((a) => a.isVerified);

  return (
    <div className="bg-steel-50 min-h-screen">
      <section className="bg-navy-950 text-white py-14 bg-navy-grid">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-amberforge-400">
            Standards & Compliance
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold">
            Quality Assurance & Certifications
          </h1>
          <p className="mt-3 max-w-2xl text-steel-200 text-base">
            Disciplined shop-floor quality verification paired with transparent documentation. Only administrator-verified certificates and awards are published below.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Quality & Safety Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-steel-200 bg-white p-8 shadow-steel">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amberforge-400">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">
              Quality Assurance Policy
            </h2>
            <p className="mt-2.5 text-steel-600 leading-relaxed">{settings.qualityCommitment}</p>
          </div>

          <div className="rounded-2xl border border-steel-200 bg-white p-8 shadow-steel">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-amberforge-400">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-navy-900">
              Workplace & Product Safety Commitment
            </h2>
            <p className="mt-2.5 text-steel-600 leading-relaxed">{settings.safetyCommitment}</p>
          </div>
        </div>

        {/* 4-Stage Shop-Floor Inspection */}
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            4-Stage Manufacturing Quality Control
          </h2>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {QA_STAGES.map((q) => (
              <div key={q.stage} className="rounded-xl border border-steel-200 bg-white p-6 shadow-sm">
                <div className="font-mono text-xs font-bold text-amberforge-600">{q.stage}</div>
                <h3 className="mt-2 font-display text-lg font-bold text-navy-900">{q.title}</h3>
                <p className="mt-2 text-xs text-steel-600 leading-relaxed">{q.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Certifications Registry */}
        <div className="rounded-2xl border border-steel-200 bg-white p-7 sm:p-9 shadow-steel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-steel-100 pb-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy-900">
                Verified Certifications & Test Reports
              </h2>
              <p className="text-xs text-steel-500 mt-1">
                Third-party accreditations and test certificates uploaded by authorized administrators.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified Documents Only
            </span>
          </div>

          {verifiedCerts.length > 0 ? (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifiedCerts.map((cert, i) => (
                <div key={cert._id || i} className="rounded-xl border border-steel-200 bg-steel-50 p-5 flex justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">{cert.title}</h3>
                    <p className="text-xs text-steel-600 mt-0.5">
                      Issuer: {cert.issuer} {cert.certificateCode ? `• Code: ${cert.certificateCode}` : ''}
                    </p>
                    {cert.validUntil && (
                      <p className="text-xs text-steel-500 mt-0.5">Valid Until: {cert.validUntil}</p>
                    )}
                    {cert.description && (
                      <p className="mt-2 text-xs text-steel-700">{cert.description}</p>
                    )}
                  </div>
                  {cert.documentUrl && (
                    <a
                      href={cert.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 self-start inline-flex items-center gap-1.5 rounded-md bg-navy-900 px-3 py-2 text-xs font-bold text-white hover:bg-navy-800"
                    >
                      <FileDown className="h-3.5 w-3.5" /> PDF
                    </a>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-steel-300 bg-steel-50 p-8 text-center">
              <ShieldAlert className="mx-auto h-9 w-9 text-steel-400" />
              <h3 className="mt-2.5 font-display text-lg font-bold text-navy-900">
                Awaiting Verified Certificate Uploads
              </h3>
              <p className="mt-1 max-w-xl mx-auto text-sm text-steel-600">
                No fabricated or placeholder certificates are displayed. Administrators can add verified ISO, fire-test, or material certification documents from Admin → Company Settings.
              </p>
            </div>
          )}
        </div>

        {/* Verified Awards */}
        <div className="rounded-2xl border border-steel-200 bg-white p-7 sm:p-9 shadow-steel">
          <h2 className="font-display text-2xl font-extrabold text-navy-900">
            Awards & Recognitions
          </h2>
          {verifiedAwards.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              {verifiedAwards.map((aw, i) => (
                <div key={aw._id || i} className="rounded-xl border border-steel-200 bg-steel-50 p-5">
                  <Award className="h-6 w-6 text-amberforge-600" />
                  <h3 className="mt-2 font-display text-lg font-bold text-navy-900">{aw.title}</h3>
                  <p className="text-xs text-steel-600">
                    {aw.awardingBody} {aw.year ? `(${aw.year})` : ''}
                  </p>
                  {aw.description && <p className="mt-2 text-xs text-steel-700">{aw.description}</p>}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-steel-600">
              Verified industry awards and recognitions added by administrators will appear here.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
