import { useEffect } from 'react';
import { useSettings } from '../hooks/useSettings';

export default function AnalyticsBridge() {
  const { settings } = useSettings();
  const gaId = settings?.analytics?.googleAnalyticsId || import.meta.env.VITE_GA_MEASUREMENT_ID || '';
  const gscMeta = settings?.analytics?.googleSearchConsoleMeta || import.meta.env.VITE_GSC_VERIFICATION || '';
  const pixelId = settings?.analytics?.metaPixelId || import.meta.env.VITE_META_PIXEL_ID || '';

  useEffect(() => {
    if (gscMeta) {
      let tag = document.head.querySelector('meta[name="google-site-verification"]');
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', 'google-site-verification');
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', gscMeta);
    }
  }, [gscMeta]);

  useEffect(() => {
    if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;
    if (document.getElementById('sp-ga4-script')) return;

    const script = document.createElement('script');
    script.id = 'sp-ga4-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);
  }, [gaId]);

  useEffect(() => {
    if (!pixelId || !/^\d{6,20}$/.test(pixelId)) return;
    if (document.getElementById('sp-meta-pixel')) return;

    const inline = document.createElement('script');
    inline.id = 'sp-meta-pixel';
    inline.text = `
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
      fbq('track', 'PageView');
    `;
    document.head.appendChild(inline);
  }, [pixelId]);

  return null;
}
