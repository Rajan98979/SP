import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, ShieldCheck, Star } from 'lucide-react';

export default function TestimonialSlider({ testimonials = [] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (testimonials.length <= 1) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % testimonials.length), 7000);
    return () => clearInterval(id);
  }, [testimonials.length]);

  if (!testimonials.length) {
    return (
      <div className="rounded-xl border border-dashed border-steel-300 bg-steel-50 p-8 text-center">
        <p className="font-display text-lg font-bold text-navy-900">
          Verified Client Reviews & Feedback Portal
        </p>
        <p className="mt-1 text-sm text-steel-600">
          Verified client testimonials are published directly by SP INDUSTRIES administrators upon project completion.
        </p>
      </div>
    );
  }

  const item = testimonials[index % testimonials.length];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-steel-200 bg-white p-6 sm:p-10 shadow-steel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-amberforge-500">
          <Quote className="h-7 w-7" />
          <div className="flex items-center gap-0.5">
            {Array.from({ length: item.rating || 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amberforge-400 text-amberforge-400" />
            ))}
          </div>
        </div>

        {item.isVerified ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" /> Verified Client Review
          </span>
        ) : (
          <span className="rounded-full bg-steel-100 border border-steel-300 px-3 py-1 text-xs font-semibold text-steel-600">
            Editable Placeholder Slot (Sample Format)
          </span>
        )}
      </div>

      <blockquote className="mt-5 text-base sm:text-lg text-steel-800 leading-relaxed font-medium">
        “{item.quote}”
      </blockquote>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-steel-100 pt-4">
        <div>
          <div className="font-display text-base font-bold text-navy-900">{item.authorName}</div>
          <div className="text-xs text-steel-500">
            {item.role} {item.companyLabel ? `• ${item.companyLabel}` : ''}
          </div>
        </div>

        {testimonials.length > 1 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
              aria-label="Previous testimonial"
              className="rounded-md border border-steel-200 p-2 text-steel-700 hover:bg-steel-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % testimonials.length)}
              aria-label="Next testimonial"
              className="rounded-md border border-steel-200 p-2 text-steel-700 hover:bg-steel-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
