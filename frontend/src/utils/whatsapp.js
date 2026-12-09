export function buildWhatsAppLink(rawNumber, messageText) {
  const digits = String(rawNumber || '910000000000').replace(/[^\d]/g, '') || '910000000000';
  const encoded = encodeURIComponent(
    messageText || 'Hello SP INDUSTRIES team, I would like to enquire about heavy-duty industrial doors.'
  );
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildTelLink(phone = '') {
  const cleaned = String(phone).replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : '#';
}

export function trackAnalyticsEvent(eventName, params = {}) {
  if (typeof window !== 'undefined') {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, params);
    }
  }
}
