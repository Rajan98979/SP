import { supabase, isSupabaseConfigured } from './supabaseClient';
import {
  categoryApi,
  productApi,
  serviceApi,
  projectApi,
  testimonialApi,
  promotionApi,
  settingsApi,
} from './api';

let cmsSchemaPending = false;

export function isCmsSchemaPending() {
  return cmsSchemaPending;
}

function isMissingCmsTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

function schemaNotAppliedError(action = 'save this change') {
  cmsSchemaPending = true;
  return new Error(
    `Supabase CMS database tables are not created yet, so Supabase cannot ${action}. Run supabase/migrations/2026120901_sp_industries_cms_and_clients.sql once in your Supabase SQL Editor.`
  );
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || `item-${Date.now().toString(36)}`;
}

// ============================================================================
// Row Mappers (Postgres snake_case <-> React UI camelCase)
// ============================================================================

export function mapCategoryRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortTag: row.short_tag || '',
    description: row.description || '',
    image: row.image || '/images/door-heavy-duty.png',
    iconName: row.icon_name || 'Shield',
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active !== false,
    seoTitle: row.seo_title || '',
    seoDescription: row.seo_description || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapProductRow(row) {
  if (!row) return null;
  const cat = row.category;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku || '',
    categoryId: row.category_id,
    categorySlug: row.category_slug || cat?.slug || '',
    category: cat
      ? {
          _id: cat.id,
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          shortTag: cat.short_tag || '',
        }
      : row.category_id || '',
    shortDescription: row.short_description || '',
    description: row.description || '',
    images: Array.isArray(row.images) && row.images.length ? row.images : ['/images/door-heavy-duty.png'],
    specifications: Array.isArray(row.specifications) ? row.specifications : [],
    specsDisclaimer: row.specs_disclaimer || '',
    availableSizes: Array.isArray(row.available_sizes) ? row.available_sizes : [],
    materials: Array.isArray(row.materials) ? row.materials : [],
    finishes: Array.isArray(row.finishes) ? row.finishes : [],
    applications: Array.isArray(row.applications) ? row.applications : [],
    keyFeatures: Array.isArray(row.key_features) ? row.key_features : [],
    fireRating: row.fire_rating || '',
    acousticRating: row.acoustic_rating || '',
    leadTime: row.lead_time || '',
    brochureUrl: row.brochure_url || '',
    isFeatured: Boolean(row.is_featured),
    isProductOfMonth: Boolean(row.is_product_of_month),
    isNewArrival: Boolean(row.is_new_arrival),
    isActive: row.is_active !== false,
    displayOrder: row.display_order ?? 0,
    viewCount: row.view_count ?? 0,
    seo: row.seo || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapServiceRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description || '',
    description: row.description || '',
    iconName: row.icon_name || 'Wrench',
    image: row.image || '/images/hero-manufacturing-plant.png',
    deliverables: Array.isArray(row.deliverables) ? row.deliverables : [],
    processSteps: Array.isArray(row.process_steps) ? row.process_steps : [],
    industries: Array.isArray(row.industries) ? row.industries : [],
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

export function mapProjectRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    slug: row.slug,
    sector: row.sector || 'Manufacturing',
    location: row.location || '',
    completionYear: row.completion_year || '',
    doorTypesUsed: Array.isArray(row.door_types_used) ? row.door_types_used : [],
    scopeSummary: row.scope_summary || '',
    description: row.description || '',
    images:
      Array.isArray(row.images) && row.images.length
        ? row.images
        : ['/images/project-facility-corridor.png'],
    clientLabel: row.client_label || '',
    isDemonstration: Boolean(row.is_demonstration),
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

export function mapClientRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    sector: row.sector || 'Manufacturing',
    logoUrl: row.logo_url || '',
    websiteUrl: row.website_url || '',
    projectSummary: row.project_summary || '',
    isVerified: Boolean(row.is_verified),
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

export function mapTestimonialRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    authorName: row.author_name,
    role: row.role || '',
    companyLabel: row.company_label || '',
    sector: row.sector || 'Industrial Manufacturing',
    rating: row.rating ?? 5,
    quote: row.quote || '',
    isVerified: Boolean(row.is_verified),
    isSampleTemplate: Boolean(row.is_sample_template),
    isFeatured: Boolean(row.is_featured),
    isActive: row.is_active !== false,
    displayOrder: row.display_order ?? 0,
    createdAt: row.created_at,
  };
}

export function mapPromotionRow(row) {
  if (!row) return null;
  const linked = row.linked_product;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    subtitle: row.subtitle || '',
    badgeText: row.badge_text || 'INDUSTRIAL CAMPAIGN',
    description: row.description || '',
    offerCode: row.offer_code || '',
    ctaText: row.cta_text || 'Explore Solution',
    ctaLink: row.cta_link || '/products',
    bannerImage: row.banner_image || '/images/hero-heavy-doors.png',
    placement: row.placement || 'promo_section',
    linkedProduct: linked
      ? { _id: linked.id, id: linked.id, name: linked.name, slug: linked.slug }
      : row.linked_product_id || null,
    accentTheme: row.accent_theme || 'navy',
    startDate: row.start_date || null,
    endDate: row.end_date || null,
    priority: row.priority ?? 0,
    isActive: row.is_active !== false,
    clickCount: row.click_count ?? 0,
    createdAt: row.created_at,
  };
}

export function mapSettingsRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    companyName: row.company_name,
    tagline: row.tagline,
    heroHeadline: row.hero_headline,
    heroSubheadline: row.hero_subheadline,
    aboutSummary: row.about_summary,
    mission: row.mission,
    vision: row.vision,
    historySummary: row.history_summary,
    qualityCommitment: row.quality_commitment,
    safetyCommitment: row.safety_commitment,
    address: row.address,
    city: row.city,
    state: row.state,
    country: row.country,
    postalCode: row.postal_code,
    phone: row.phone,
    secondaryPhone: row.secondary_phone,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    salesEmail: row.sales_email,
    businessHours: row.business_hours,
    mapEmbedUrl: row.map_embed_url,
    googleMapsLink: row.google_maps_link,
    socialLinks: row.social_links || {},
    analytics: row.analytics || {},
    seoDefaults: row.seo_defaults || {},
    generalBrochureUrl: row.general_brochure_url || '/api/products/catalogue.pdf',
    certifications: Array.isArray(row.certifications) ? row.certifications : [],
    awards: Array.isArray(row.awards) ? row.awards : [],
    teamMembers: Array.isArray(row.team_members) ? row.team_members : [],
    manufacturingCapabilities: Array.isArray(row.manufacturing_capabilities)
      ? row.manufacturing_capabilities
      : [],
    whyChooseUs: Array.isArray(row.why_choose_us) ? row.why_choose_us : [],
  };
}

function isSupabaseReady() {
  return Boolean(isSupabaseConfigured && supabase);
}

// ============================================================================
// Categories CRUD
// ============================================================================

export const categoryCmsApi = {
  async list(includeInactive = false) {
    if (!isSupabaseReady()) return categoryApi.list(includeInactive);
    let q = supabase.from('categories').select('*').order('display_order', { ascending: true });
    if (!includeInactive) q = q.eq('is_active', true);

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return categoryApi.list(includeInactive);
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapCategoryRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) return categoryApi.create(payload);
    const slug = payload.slug ? slugify(payload.slug) : slugify(payload.name);
    const { data, error } = await supabase
      .from('categories')
      .insert([
        {
          name: payload.name?.trim(),
          slug,
          short_tag: payload.shortTag || 'Industrial Door Series',
          description: payload.description || '',
          image: payload.image || '/images/door-heavy-duty.png',
          icon_name: payload.iconName || 'Shield',
          display_order: Number(payload.displayOrder) || 0,
          is_active: payload.isActive !== false,
          seo_title: payload.seoTitle || '',
          seo_description: payload.seoDescription || '',
        },
      ])
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create categories');
      throw new Error(error.message);
    }
    return { data: mapCategoryRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) return categoryApi.update(id, payload);
    const patch = {};
    if (payload.name !== undefined) patch.name = payload.name.trim();
    if (payload.slug !== undefined) patch.slug = slugify(payload.slug);
    if (payload.shortTag !== undefined) patch.short_tag = payload.shortTag;
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.image !== undefined) patch.image = payload.image;
    if (payload.iconName !== undefined) patch.icon_name = payload.iconName;
    if (payload.displayOrder !== undefined) patch.display_order = Number(payload.displayOrder) || 0;
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);
    if (payload.seoTitle !== undefined) patch.seo_title = payload.seoTitle;
    if (payload.seoDescription !== undefined) patch.seo_description = payload.seoDescription;

    const { data, error } = await supabase
      .from('categories')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update categories');
      throw new Error(error.message);
    }
    return { data: mapCategoryRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return categoryApi.remove(id);
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete categories');
      throw new Error(error.message);
    }
    return { success: true };
  },
};

// ============================================================================
// Products CRUD
// ============================================================================

export const productCmsApi = {
  async list(params = {}) {
    if (!isSupabaseReady()) return productApi.list(params);

    let q = supabase
      .from('products')
      .select('*, category:categories(id, name, slug, short_tag)', { count: 'exact' });

    if (params.includeInactive !== 'true' && params.includeInactive !== true) {
      q = q.eq('is_active', true);
    }
    if (params.category) {
      q = q.eq('category_slug', params.category);
    }
    if (params.featured === 'true' || params.featured === true) {
      q = q.eq('is_featured', true);
    }
    if (params.productOfMonth === 'true' || params.productOfMonth === true) {
      q = q.eq('is_product_of_month', true);
    }
    if (params.newArrival === 'true' || params.newArrival === true) {
      q = q.eq('is_new_arrival', true);
    }
    if (params.fireRated === 'true' || params.fireRated === true) {
      q = q.neq('fire_rating', '');
    }

    if (params.sort === 'newest') {
      q = q.order('created_at', { ascending: false });
    } else if (params.sort === 'name') {
      q = q.order('name', { ascending: true });
    } else if (params.sort === 'popular') {
      q = q.order('view_count', { ascending: false });
    } else {
      q = q.order('display_order', { ascending: true }).order('created_at', { ascending: false });
    }

    const limit = Number(params.limit) || 100;
    q = q.limit(limit);

    const { data, count, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return productApi.list(params);
      }
      throw new Error(error.message);
    }

    let items = (data || []).map(mapProductRow);

    if (params.search && String(params.search).trim()) {
      const term = String(params.search).trim().toLowerCase();
      items = items.filter((p) =>
        [p.name, p.sku, p.shortDescription, p.description, p.fireRating, p.category?.name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term)
      );
    }

    return {
      data: items,
      pagination: { total: count ?? items.length, limit },
    };
  },

  async get(slug) {
    if (!isSupabaseReady()) return productApi.get(slug);
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(id, name, slug, short_tag)')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return productApi.get(slug);
      }
      throw new Error(error.message);
    }
    if (!data) {
      throw new Error('Product not found.');
    }

    supabase.rpc('track_product_view', { p_slug: slug }).then(() => {}).catch(() => {});

    const mapped = mapProductRow(data);
    let related = [];
    if (mapped.categoryId) {
      const { data: relData } = await supabase
        .from('products')
        .select('*, category:categories(id, name, slug, short_tag)')
        .eq('is_active', true)
        .eq('category_id', mapped.categoryId)
        .neq('id', mapped.id)
        .limit(4);
      related = (relData || []).map(mapProductRow);
    }

    return { data: mapped, related };
  },

  async create(payload) {
    if (!isSupabaseReady()) return productApi.create(payload);
    const categoryId = payload.category?._id || payload.category?.id || payload.category || payload.categoryId;
    if (!categoryId) throw new Error('Please select a product category.');

    let categorySlug = payload.categorySlug || '';
    if (!categorySlug) {
      const { data: catRow } = await supabase
        .from('categories')
        .select('slug')
        .eq('id', categoryId)
        .maybeSingle();
      categorySlug = catRow?.slug || '';
    }

    const { data, error } = await supabase
      .from('products')
      .insert([
        {
          name: payload.name?.trim(),
          slug: payload.slug ? slugify(payload.slug) : slugify(payload.name),
          sku: payload.sku || '',
          category_id: categoryId,
          category_slug: categorySlug,
          short_description: payload.shortDescription || '',
          description: payload.description || '',
          images: payload.images?.length ? payload.images : ['/images/door-heavy-duty.png'],
          specifications: payload.specifications || [],
          specs_disclaimer:
            payload.specsDisclaimer ||
            'Illustrative engineering specification. Custom thicknesses, dimensions, and hardware packages are fabricated to project requirements.',
          available_sizes: payload.availableSizes || [],
          materials: payload.materials || [],
          finishes: payload.finishes || [],
          applications: payload.applications || [],
          key_features: payload.keyFeatures || [],
          fire_rating: payload.fireRating || '',
          acoustic_rating: payload.acousticRating || '',
          lead_time: payload.leadTime || '3 - 5 Weeks',
          brochure_url: payload.brochureUrl || '',
          is_featured: Boolean(payload.isFeatured),
          is_product_of_month: Boolean(payload.isProductOfMonth),
          is_new_arrival: Boolean(payload.isNewArrival),
          is_active: payload.isActive !== false,
          display_order: Number(payload.displayOrder) || 0,
          seo: payload.seo || {},
        },
      ])
      .select('*, category:categories(id, name, slug, short_tag)')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create products');
      throw new Error(error.message);
    }
    return { data: mapProductRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) return productApi.update(id, payload);
    const patch = {};
    if (payload.name !== undefined) patch.name = payload.name.trim();
    if (payload.slug !== undefined) patch.slug = slugify(payload.slug);
    if (payload.sku !== undefined) patch.sku = payload.sku;
    if (payload.category !== undefined || payload.categoryId !== undefined) {
      const catId = payload.category?._id || payload.category?.id || payload.category || payload.categoryId;
      if (catId) {
        patch.category_id = catId;
        const { data: catRow } = await supabase
          .from('categories')
          .select('slug')
          .eq('id', catId)
          .maybeSingle();
        if (catRow?.slug) patch.category_slug = catRow.slug;
      }
    }
    if (payload.shortDescription !== undefined) patch.short_description = payload.shortDescription;
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.images !== undefined) patch.images = payload.images;
    if (payload.specifications !== undefined) patch.specifications = payload.specifications;
    if (payload.specsDisclaimer !== undefined) patch.specs_disclaimer = payload.specsDisclaimer;
    if (payload.availableSizes !== undefined) patch.available_sizes = payload.availableSizes;
    if (payload.materials !== undefined) patch.materials = payload.materials;
    if (payload.finishes !== undefined) patch.finishes = payload.finishes;
    if (payload.applications !== undefined) patch.applications = payload.applications;
    if (payload.keyFeatures !== undefined) patch.key_features = payload.keyFeatures;
    if (payload.fireRating !== undefined) patch.fire_rating = payload.fireRating;
    if (payload.acousticRating !== undefined) patch.acoustic_rating = payload.acousticRating;
    if (payload.leadTime !== undefined) patch.lead_time = payload.leadTime;
    if (payload.brochureUrl !== undefined) patch.brochure_url = payload.brochureUrl;
    if (payload.isFeatured !== undefined) patch.is_featured = Boolean(payload.isFeatured);
    if (payload.isProductOfMonth !== undefined) patch.is_product_of_month = Boolean(payload.isProductOfMonth);
    if (payload.isNewArrival !== undefined) patch.is_new_arrival = Boolean(payload.isNewArrival);
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);
    if (payload.displayOrder !== undefined) patch.display_order = Number(payload.displayOrder) || 0;
    if (payload.seo !== undefined) patch.seo = payload.seo;

    const { data, error } = await supabase
      .from('products')
      .update(patch)
      .eq('id', id)
      .select('*, category:categories(id, name, slug, short_tag)')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update products');
      throw new Error(error.message);
    }
    return { data: mapProductRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return productApi.remove(id);
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete products');
      throw new Error(error.message);
    }
    return { success: true };
  },

  brochureUrl: (slug) => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    const isRemoteApi = /^https?:\/\//i.test(apiBase);
    const isLocalHost =
      typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    if (isRemoteApi || isLocalHost) {
      return productApi.brochureUrl(slug);
    }
    const seededSlugs = new Set([
      'sp-hd900-heavy-duty-reinforced-double-door',
      'sp-st450-flush-industrial-steel-doorset',
      'sp-fr120-fire-rated-emergency-exit-door',
      'sp-cr300-modular-cleanroom-steel-door',
      'sp-ac48-acoustic-soundproof-steel-door',
      'sp-sl800-horizontal-sliding-industrial-door',
      'sp-at600-automated-industrial-door',
      'sp-cs950-custom-oversized-heavy-steel-door',
      'sp-sc700-high-security-industrial-steel-door',
      'sp-sp900-hermetic-special-purpose-door',
    ]);
    return seededSlugs.has(slug)
      ? `/brochures/${slug}-datasheet.pdf`
      : '/brochures/sp-industries-catalogue.pdf';
  },
  catalogueUrl: () => {
    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';
    const isRemoteApi = /^https?:\/\//i.test(apiBase);
    const isLocalHost =
      typeof window !== 'undefined' && /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
    return isRemoteApi || isLocalHost
      ? productApi.catalogueUrl()
      : '/brochures/sp-industries-catalogue.pdf';
  },
};

// ============================================================================
// Services CRUD
// ============================================================================

export const serviceCmsApi = {
  async list(includeInactive = false) {
    if (!isSupabaseReady()) return serviceApi.list(includeInactive);
    let q = supabase.from('services').select('*').order('display_order', { ascending: true });
    if (!includeInactive) q = q.eq('is_active', true);

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return serviceApi.list(includeInactive);
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapServiceRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) return serviceApi.create(payload);
    const { data, error } = await supabase
      .from('services')
      .insert([
        {
          title: payload.title?.trim(),
          slug: payload.slug ? slugify(payload.slug) : slugify(payload.title),
          short_description: payload.shortDescription || '',
          description: payload.description || '',
          icon_name: payload.iconName || 'Wrench',
          image: payload.image || '/images/hero-manufacturing-plant.png',
          deliverables: payload.deliverables || [],
          process_steps: payload.processSteps || [],
          industries: payload.industries || [],
          display_order: Number(payload.displayOrder) || 0,
          is_active: payload.isActive !== false,
        },
      ])
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create services');
      throw new Error(error.message);
    }
    return { data: mapServiceRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) return serviceApi.update(id, payload);
    const patch = {};
    if (payload.title !== undefined) patch.title = payload.title.trim();
    if (payload.shortDescription !== undefined) patch.short_description = payload.shortDescription;
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.iconName !== undefined) patch.icon_name = payload.iconName;
    if (payload.image !== undefined) patch.image = payload.image;
    if (payload.deliverables !== undefined) patch.deliverables = payload.deliverables;
    if (payload.processSteps !== undefined) patch.process_steps = payload.processSteps;
    if (payload.industries !== undefined) patch.industries = payload.industries;
    if (payload.displayOrder !== undefined) patch.display_order = Number(payload.displayOrder) || 0;
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);

    const { data, error } = await supabase
      .from('services')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update services');
      throw new Error(error.message);
    }
    return { data: mapServiceRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return serviceApi.remove(id);
    const { error } = await supabase.from('services').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete services');
      throw new Error(error.message);
    }
    return { success: true };
  },
};

// ============================================================================
// Projects CRUD
// ============================================================================

export const projectCmsApi = {
  async list(params = {}) {
    if (!isSupabaseReady()) return projectApi.list(params);
    let q = supabase.from('projects').select('*').order('display_order', { ascending: true });
    if (params.all !== 'true' && params.all !== true) {
      q = q.eq('is_active', true);
    }
    if (params.type === 'demonstration') {
      q = q.eq('is_demonstration', true);
    } else if (params.type === 'verified') {
      q = q.eq('is_demonstration', false);
    }

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return projectApi.list(params);
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapProjectRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) return projectApi.create(payload);
    const { data, error } = await supabase
      .from('projects')
      .insert([
        {
          title: payload.title?.trim(),
          slug: payload.slug ? slugify(payload.slug) : slugify(payload.title),
          sector: payload.sector || 'Manufacturing',
          location: payload.location || '',
          completion_year: payload.completionYear || (payload.isDemonstration ? 'Demonstration Showcase' : 'Completed'),
          door_types_used: payload.doorTypesUsed || [],
          scope_summary: payload.scopeSummary || '',
          description: payload.description || payload.scopeSummary || '',
          images:
            payload.images?.length ? payload.images : ['/images/project-facility-corridor.png'],
          client_label:
            payload.clientLabel ||
            (payload.isDemonstration ? 'Demonstration Project Showcase' : 'Verified Installation'),
          is_demonstration: Boolean(payload.isDemonstration),
          is_featured: Boolean(payload.isFeatured),
          display_order: Number(payload.displayOrder) || 0,
          is_active: payload.isActive !== false,
        },
      ])
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create projects');
      throw new Error(error.message);
    }
    return { data: mapProjectRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) return projectApi.update(id, payload);
    const patch = {};
    if (payload.title !== undefined) patch.title = payload.title.trim();
    if (payload.sector !== undefined) patch.sector = payload.sector;
    if (payload.location !== undefined) patch.location = payload.location;
    if (payload.completionYear !== undefined) patch.completion_year = payload.completionYear;
    if (payload.doorTypesUsed !== undefined) patch.door_types_used = payload.doorTypesUsed;
    if (payload.scopeSummary !== undefined) patch.scope_summary = payload.scopeSummary;
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.images !== undefined) patch.images = payload.images;
    if (payload.clientLabel !== undefined) patch.client_label = payload.clientLabel;
    if (payload.isDemonstration !== undefined) patch.is_demonstration = Boolean(payload.isDemonstration);
    if (payload.isFeatured !== undefined) patch.is_featured = Boolean(payload.isFeatured);
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);

    const { data, error } = await supabase
      .from('projects')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update projects');
      throw new Error(error.message);
    }
    return { data: mapProjectRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return projectApi.remove(id);
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete projects');
      throw new Error(error.message);
    }
    return { success: true };
  },
};

// ============================================================================
// Clients CRUD (Normalized Supabase public.clients table)
// ============================================================================

export const clientCmsApi = {
  async list(params = {}) {
    if (!isSupabaseReady()) return { data: [] };
    let q = supabase.from('clients').select('*').order('display_order', { ascending: true });
    if (params.all !== 'true' && params.all !== true) {
      q = q.eq('is_active', true).eq('is_verified', true);
    }

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return { data: [] };
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapClientRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) throw new Error('Supabase is required to manage client records.');
    const { data, error } = await supabase
      .from('clients')
      .insert([
        {
          name: payload.name?.trim(),
          sector: payload.sector || 'Manufacturing',
          logo_url: payload.logoUrl || '',
          website_url: payload.websiteUrl || '',
          project_summary: payload.projectSummary || '',
          is_verified: payload.isVerified !== false,
          is_featured: Boolean(payload.isFeatured),
          display_order: Number(payload.displayOrder) || 0,
          is_active: payload.isActive !== false,
        },
      ])
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create client records');
      throw new Error(error.message);
    }
    return { data: mapClientRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) throw new Error('Supabase is required to manage client records.');
    const patch = {};
    if (payload.name !== undefined) patch.name = payload.name.trim();
    if (payload.sector !== undefined) patch.sector = payload.sector;
    if (payload.logoUrl !== undefined) patch.logo_url = payload.logoUrl;
    if (payload.websiteUrl !== undefined) patch.website_url = payload.websiteUrl;
    if (payload.projectSummary !== undefined) patch.project_summary = payload.projectSummary;
    if (payload.isVerified !== undefined) patch.is_verified = Boolean(payload.isVerified);
    if (payload.isFeatured !== undefined) patch.is_featured = Boolean(payload.isFeatured);
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);

    const { data, error } = await supabase
      .from('clients')
      .update(patch)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update client records');
      throw new Error(error.message);
    }
    return { data: mapClientRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) throw new Error('Supabase is required to manage client records.');
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete client records');
      throw new Error(error.message);
    }
    return { success: true };
  },
};

// ============================================================================
// Testimonials CRUD
// ============================================================================

export const testimonialCmsApi = {
  async list(params = {}) {
    if (!isSupabaseReady()) return testimonialApi.list(params);
    let q = supabase.from('testimonials').select('*').order('display_order', { ascending: true });
    if (params.all !== 'true' && params.all !== true) {
      q = q.eq('is_active', true);
    }

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return testimonialApi.list(params);
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapTestimonialRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) return testimonialApi.create(payload);
    const { data, error } = await supabase
      .from('testimonials')
      .insert([
        {
          author_name: payload.authorName?.trim(),
          role: payload.role || 'Facility Engineering Lead',
          company_label: payload.companyLabel || '',
          sector: payload.sector || 'Manufacturing',
          rating: Math.max(1, Math.min(5, Number(payload.rating) || 5)),
          quote: payload.quote?.trim(),
          is_verified: Boolean(payload.isVerified),
          is_sample_template: Boolean(payload.isSampleTemplate),
          is_featured: payload.isFeatured !== false,
          display_order: Number(payload.displayOrder) || 0,
          is_active: payload.isActive !== false,
        },
      ])
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create testimonials');
      throw new Error(error.message);
    }
    return { data: mapTestimonialRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return testimonialApi.remove(id);
    const { error } = await supabase.from('testimonials').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete testimonials');
      throw new Error(error.message);
    }
    return { success: true };
  },
};

// ============================================================================
// Promotions CRUD
// ============================================================================

export const promotionCmsApi = {
  async list(params = {}) {
    if (!isSupabaseReady()) return promotionApi.list(params);
    let q = supabase
      .from('promotions')
      .select('*, linked_product:products(id, name, slug)')
      .order('priority', { ascending: false })
      .order('created_at', { ascending: false });

    if (params.all !== 'true' && params.all !== true) {
      q = q.eq('is_active', true);
    }
    if (params.placement) {
      q = q.eq('placement', params.placement);
    }

    const { data, error } = await q;
    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return promotionApi.list(params);
      }
      throw new Error(error.message);
    }
    return { data: (data || []).map(mapPromotionRow) };
  },

  async create(payload) {
    if (!isSupabaseReady()) return promotionApi.create(payload);
    const linkedProductId = payload.linkedProduct || null;
    const { data, error } = await supabase
      .from('promotions')
      .insert([
        {
          title: payload.title?.trim(),
          subtitle: payload.subtitle || '',
          badge_text: payload.badgeText || 'INDUSTRIAL CAMPAIGN',
          description: payload.description || '',
          offer_code: payload.offerCode || '',
          cta_text: payload.ctaText || 'Explore Solution',
          cta_link: payload.ctaLink || '/products',
          banner_image: payload.bannerImage || '/images/hero-heavy-doors.png',
          placement: payload.placement || 'promo_section',
          linked_product_id: linkedProductId || null,
          accent_theme: payload.accentTheme || 'navy',
          start_date: payload.startDate ? new Date(payload.startDate).toISOString() : null,
          end_date: payload.endDate ? new Date(payload.endDate).toISOString() : null,
          priority: Number(payload.priority) || 0,
          is_active: payload.isActive !== false,
        },
      ])
      .select('*, linked_product:products(id, name, slug)')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('create promotions');
      throw new Error(error.message);
    }
    return { data: mapPromotionRow(data) };
  },

  async update(id, payload) {
    if (!isSupabaseReady()) return promotionApi.update(id, payload);
    const patch = {};
    if (payload.title !== undefined) patch.title = payload.title.trim();
    if (payload.subtitle !== undefined) patch.subtitle = payload.subtitle;
    if (payload.badgeText !== undefined) patch.badge_text = payload.badgeText;
    if (payload.description !== undefined) patch.description = payload.description;
    if (payload.offerCode !== undefined) patch.offer_code = payload.offerCode;
    if (payload.ctaText !== undefined) patch.cta_text = payload.ctaText;
    if (payload.ctaLink !== undefined) patch.cta_link = payload.ctaLink;
    if (payload.bannerImage !== undefined) patch.banner_image = payload.bannerImage;
    if (payload.placement !== undefined) patch.placement = payload.placement;
    if (payload.linkedProduct !== undefined) patch.linked_product_id = payload.linkedProduct || null;
    if (payload.startDate !== undefined) {
      patch.start_date = payload.startDate ? new Date(payload.startDate).toISOString() : null;
    }
    if (payload.endDate !== undefined) {
      patch.end_date = payload.endDate ? new Date(payload.endDate).toISOString() : null;
    }
    if (payload.priority !== undefined) patch.priority = Number(payload.priority) || 0;
    if (payload.isActive !== undefined) patch.is_active = Boolean(payload.isActive);

    const { data, error } = await supabase
      .from('promotions')
      .update(patch)
      .eq('id', id)
      .select('*, linked_product:products(id, name, slug)')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update promotions');
      throw new Error(error.message);
    }
    return { data: mapPromotionRow(data) };
  },

  async remove(id) {
    if (!isSupabaseReady()) return promotionApi.remove(id);
    const { error } = await supabase.from('promotions').delete().eq('id', id);
    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('delete promotions');
      throw new Error(error.message);
    }
    return { success: true };
  },

  trackClick(id) {
    if (!isSupabaseReady() || !id) return Promise.resolve();
    return supabase.rpc('track_promotion_click', { promo_id: id }).catch(() => {});
  },
};

// ============================================================================
// Company Settings CRUD
// ============================================================================

export const settingsCmsApi = {
  async get() {
    if (!isSupabaseReady()) return settingsApi.get();
    const { data, error } = await supabase
      .from('company_settings')
      .select('*')
      .eq('singleton_key', 'primary')
      .maybeSingle();

    if (error) {
      if (isMissingCmsTableError(error)) {
        cmsSchemaPending = true;
        return settingsApi.get();
      }
      throw new Error(error.message);
    }
    if (!data) {
      return settingsApi.get();
    }
    return { data: mapSettingsRow(data) };
  },

  async update(payload) {
    if (!isSupabaseReady()) return settingsApi.update(payload);
    const patch = {
      company_name: payload.companyName || 'SP INDUSTRIES',
      tagline: payload.tagline || '',
      hero_headline: payload.heroHeadline || '',
      hero_subheadline: payload.heroSubheadline || '',
      about_summary: payload.aboutSummary || '',
      mission: payload.mission || '',
      vision: payload.vision || '',
      history_summary: payload.historySummary || '',
      quality_commitment: payload.qualityCommitment || '',
      safety_commitment: payload.safetyCommitment || '',
      address: payload.address || '',
      city: payload.city || '',
      state: payload.state || '',
      country: payload.country || 'India',
      postal_code: payload.postalCode || '',
      phone: payload.phone || '',
      secondary_phone: payload.secondaryPhone || '',
      whatsapp_number: payload.whatsappNumber || '',
      email: payload.email || '',
      sales_email: payload.salesEmail || '',
      business_hours: payload.businessHours || '',
      map_embed_url: payload.mapEmbedUrl || '',
      google_maps_link: payload.googleMapsLink || '',
      social_links: payload.socialLinks || {},
      analytics: payload.analytics || {},
      seo_defaults: payload.seoDefaults || {},
      general_brochure_url: payload.generalBrochureUrl || '/api/products/catalogue.pdf',
      certifications: payload.certifications || [],
      awards: payload.awards || [],
      team_members: payload.teamMembers || [],
      manufacturing_capabilities: payload.manufacturingCapabilities || [],
      why_choose_us: payload.whyChooseUs || [],
    };

    const { data, error } = await supabase
      .from('company_settings')
      .upsert([{ singleton_key: 'primary', ...patch }], { onConflict: 'singleton_key' })
      .select('*')
      .single();

    if (error) {
      if (isMissingCmsTableError(error)) throw schemaNotAppliedError('update company settings');
      throw new Error(error.message);
    }
    return { data: mapSettingsRow(data) };
  },
};

// ============================================================================
// Supabase Storage Uploads ('sp-media' bucket)
// ============================================================================

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_DOC_TYPES = new Set(['application/pdf']);
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

async function uploadFileToBucket(file, folder, allowedTypes) {
  if (!file) throw new Error('No file selected.');
  if (!allowedTypes.has(file.type)) {
    throw new Error(`Unsupported file format (${file.type || 'unknown'}). Allowed: JPG, PNG, WEBP or PDF.`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File exceeds the 15 MB upload limit.');
  }
  if (!isSupabaseReady()) {
    throw new Error('Supabase Storage is not configured.');
  }

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const safeBase = slugify(file.name.replace(/\.[^.]+$/, '')).slice(0, 48);
  const path = `${folder}/${Date.now()}-${safeBase}.${ext}`;

  const { error } = await supabase.storage.from('sp-media').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    if (String(error.message || '').toLowerCase().includes('bucket not found')) {
      throw schemaNotAppliedError('upload files to the sp-media bucket');
    }
    throw new Error(error.message || 'Failed to upload file to Supabase Storage.');
  }

  const { data } = supabase.storage.from('sp-media').getPublicUrl(path);
  return { data: { url: data.publicUrl, path } };
}

export const storageUploadApi = {
  uploadImage: (file, folder = 'general') => uploadFileToBucket(file, folder, ALLOWED_IMAGE_TYPES),
  uploadDocument: (file, folder = 'documents') => uploadFileToBucket(file, folder, ALLOWED_DOC_TYPES),
};

// ============================================================================
// Combined Admin CMS Telemetry Summary
// ============================================================================

export async function fetchCmsCounts() {
  if (!isSupabaseReady()) {
    return { products: 0, categories: 0, promotions: 0, projects: 0, clients: 0, schemaPending: false };
  }

  const [prodRes, catRes, promoRes, projRes, clientRes] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('promotions').select('id', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('projects').select('id', { count: 'exact', head: true }),
    supabase.from('clients').select('id', { count: 'exact', head: true }),
  ]);

  const anyMissing = [prodRes, catRes, promoRes, projRes, clientRes].some((r) =>
    isMissingCmsTableError(r.error)
  );
  if (anyMissing) {
    cmsSchemaPending = true;
    const [p, c, pr] = await Promise.all([
      productApi.list({ limit: 1 }).catch(() => null),
      categoryApi.list(true).catch(() => null),
      promotionApi.list().catch(() => null),
    ]);
    return {
      products: p?.pagination?.total ?? p?.data?.length ?? 0,
      categories: c?.data?.length ?? 0,
      promotions: pr?.data?.length ?? 0,
      projects: 0,
      clients: 0,
      schemaPending: true,
    };
  }

  return {
    products: prodRes.count ?? 0,
    categories: catRes.count ?? 0,
    promotions: promoRes.count ?? 0,
    projects: projRes.count ?? 0,
    clients: clientRes.count ?? 0,
    schemaPending: false,
  };
}
