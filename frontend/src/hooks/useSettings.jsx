import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { settingsCmsApi, categoryCmsApi, promotionCmsApi } from '../services/supabaseCmsService';

const DEFAULT_SETTINGS = {
  companyName: 'SP INDUSTRIES',
  tagline: 'Heavy Doors Manufacturing & Industrial Solutions',
  heroHeadline: 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
  heroSubheadline:
    'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
  address: 'Plot No. [Editable Placeholder], Industrial Estate Phase II',
  city: 'Industrial Hub (Editable)',
  state: 'Maharashtra (Editable)',
  country: 'India',
  phone: '+91-000-000-0000 (Placeholder)',
  whatsappNumber: '910000000000',
  email: 'info@spindustries-example.com',
  salesEmail: 'sales@spindustries-example.com',
  businessHours: 'Mon – Sat: 09:00 AM – 06:30 PM',
  generalBrochureUrl: '/api/products/catalogue.pdf',
  socialLinks: {},
  analytics: {},
  certifications: [],
  awards: [],
  clientLogos: [],
  teamMembers: [],
  manufacturingCapabilities: [],
  whyChooseUs: [],
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [settingsRes, categoriesRes, promosRes] = await Promise.all([
        settingsCmsApi.get().catch(() => ({ data: DEFAULT_SETTINGS })),
        categoryCmsApi.list().catch(() => ({ data: [] })),
        promotionCmsApi.list().catch(() => ({ data: [] })),
      ]);
      if (settingsRes?.data) setSettings({ ...DEFAULT_SETTINGS, ...settingsRes.data });
      if (categoriesRes?.data) setCategories(categoriesRes.data);
      if (promosRes?.data) setPromotions(promosRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        categories,
        promotions,
        loading,
        refreshSiteData,
        setSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
