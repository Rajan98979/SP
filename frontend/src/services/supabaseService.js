import { supabase, isSupabaseConfigured } from './supabaseClient';
import { enquiryApi, quotationApi, newsletterApi } from './api';

const recentSubmissions = new Map();
const DUPLICATE_WINDOW_MS = 15000;

export function sanitizeText(value, maxLength = 2000) {
  return String(value ?? '')
    .replace(/\0/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email) {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(String(email || '').trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function makeRefCode(prefix) {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${stamp}-${rand}`;
}

function guardDuplicateSubmission(key) {
  const now = Date.now();
  for (const [k, ts] of recentSubmissions.entries()) {
    if (now - ts > DUPLICATE_WINDOW_MS) recentSubmissions.delete(k);
  }
  const prev = recentSubmissions.get(key);
  if (prev && now - prev < DUPLICATE_WINDOW_MS) {
    throw new Error(
      'This submission was just received. Please wait a few seconds before submitting again.'
    );
  }
}

function markSubmitted(key) {
  recentSubmissions.set(key, Date.now());
}

function mapSupabaseError(error, fallbackMessage) {
  if (!error) return fallbackMessage;
  if (error.code === '23505') {
    return 'A duplicate record with these details already exists.';
  }
  if (error.code === '23514') {
    return 'Please verify all required fields (valid email, 7–15 digit phone number, and complete details).';
  }
  if (error.code === '42501') {
    return 'Submission blocked by security policy. Ensure required fields match valid formats.';
  }
  return error.message || fallbackMessage;
}

function ensureClientReady() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase database connection is not configured. Please check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'
    );
  }
}

export async function submitContactEnquiry(input) {
  if (input.honeypot) {
    throw new Error('Submission could not be processed.');
  }

  const fullName = sanitizeText(input.name ?? input.full_name, 120);
  const companyName = sanitizeText(input.company ?? input.company_name, 160);
  const email = sanitizeText(input.email, 254).toLowerCase();
  const phone = sanitizeText(input.phone, 40);
  const whatsapp = sanitizeText(input.whatsapp, 40);
  const city = sanitizeText(input.city, 100);
  const subject = sanitizeText(input.subject || 'Heavy-Duty Doors Enquiry', 200);
  const message = sanitizeText(input.message, 4000);
  const enquiryType = ['general', 'product', 'service', 'campaign'].includes(input.type)
    ? input.type
    : 'general';
  const productSlug = sanitizeText(input.productSlug, 180);
  const productName = sanitizeText(input.productName, 200);
  const sourcePage = sanitizeText(input.sourcePage || '/', 200);

  if (fullName.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
  if (!isValidPhone(phone)) throw new Error('Please enter a valid phone number (7–15 digits).');
  if (subject.length < 2) throw new Error('Please provide a brief enquiry subject.');
  if (message.length < 5) throw new Error('Please enter your enquiry message (at least 5 characters).');

  const dupKey = `enquiry:${email}:${subject}:${message.slice(0, 60)}`;
  guardDuplicateSubmission(dupKey);
  ensureClientReady();

  const referenceCode = makeRefCode('SPE');
  const { error } = await supabase.from('contact_enquiries').insert([
    {
      reference_code: referenceCode,
      full_name: fullName,
      company_name: companyName,
      email,
      phone,
      whatsapp,
      city,
      subject,
      message,
      enquiry_type: enquiryType,
      product_slug: productSlug,
      product_name: productName,
      source_page: sourcePage,
      status: 'Pending',
      internal_notes: '',
      is_test_record: Boolean(input.isTestRecord),
    },
  ]);

  if (error) {
    throw new Error(mapSupabaseError(error, 'Failed to submit contact enquiry to Supabase.'));
  }

  markSubmitted(dupKey);

  // Best-effort secondary notification dispatch (never determines form success)
  enquiryApi
    .submit({
      name: fullName,
      company: companyName,
      email,
      phone,
      whatsapp,
      city,
      subject,
      message,
      type: enquiryType,
      productName,
      sourcePage,
    })
    .catch(() => {});

  return { referenceCode };
}

export async function submitQuotationRequest(input) {
  if (input.honeypot) {
    throw new Error('Submission could not be processed.');
  }

  const fullName = sanitizeText(input.customerName ?? input.full_name, 120);
  const companyName = sanitizeText(input.companyName ?? input.company_name, 160);
  const email = sanitizeText(input.email, 254).toLowerCase();
  const phone = sanitizeText(input.phone, 40);
  const whatsapp = sanitizeText(input.whatsapp, 40);
  const projectLocation = sanitizeText(input.projectLocation, 180);
  const industry = sanitizeText(input.industry || 'Manufacturing', 120);
  const productOrService = sanitizeText(
    input.productName ?? input.product_or_service ?? 'Custom Heavy-Duty Industrial Door',
    200
  );
  const productSlug = sanitizeText(input.productSlug, 180);
  const doorConfiguration = sanitizeText(input.doorConfiguration || 'Double Leaf Hinged', 120);
  const quantity = Math.max(1, Math.min(10000, parseInt(input.quantity, 10) || 1));
  const widthMm = sanitizeText(input.widthMm ?? input.dimensions?.widthMm, 40);
  const heightMm = sanitizeText(input.heightMm ?? input.dimensions?.heightMm, 40);
  const wallThicknessMm = sanitizeText(
    input.wallThicknessMm ?? input.dimensions?.wallThicknessMm,
    40
  );
  const finishPreference = sanitizeText(input.finishPreference || 'Powder Coated Steel', 120);
  const fireRatingRequired = sanitizeText(input.fireRatingRequired || 'Standard Non-Rated', 120);
  const timeline = sanitizeText(input.timeline || 'Within 4-8 weeks', 120);
  const requirements = sanitizeText(input.additionalNotes ?? input.requirements, 4000);

  if (fullName.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (companyName.length < 2) throw new Error('Please enter your company or organization name.');
  if (!isValidEmail(email)) throw new Error('Please enter a valid business email address.');
  if (!isValidPhone(phone)) throw new Error('Please enter a valid phone number (7–15 digits).');
  if (quantity < 1 || quantity > 10000) throw new Error('Quantity must be between 1 and 10,000.');

  const dupKey = `quote:${email}:${productOrService}:${quantity}`;
  guardDuplicateSubmission(dupKey);
  ensureClientReady();

  const quoteReference = makeRefCode('SPQ');
  const { error } = await supabase.from('quotation_requests').insert([
    {
      quote_reference: quoteReference,
      full_name: fullName,
      company_name: companyName,
      email,
      phone,
      whatsapp,
      project_location: projectLocation,
      industry,
      product_or_service: productOrService,
      product_slug: productSlug,
      door_configuration: doorConfiguration,
      quantity,
      width_mm: widthMm,
      height_mm: heightMm,
      wall_thickness_mm: wallThicknessMm,
      finish_preference: finishPreference,
      fire_rating_required: fireRatingRequired,
      timeline,
      requirements,
      estimated_value: '',
      status: 'Pending',
      internal_notes: '',
      is_test_record: Boolean(input.isTestRecord),
    },
  ]);

  if (error) {
    throw new Error(mapSupabaseError(error, 'Failed to submit quotation request to Supabase.'));
  }

  markSubmitted(dupKey);

  quotationApi
    .submit({
      customerName: fullName,
      companyName,
      email,
      phone,
      whatsapp,
      projectLocation,
      industry,
      productName: productOrService,
      doorConfiguration,
      quantity,
      dimensions: { widthMm, heightMm, wallThicknessMm },
      finishPreference,
      fireRatingRequired,
      timeline,
      additionalNotes: requirements,
    })
    .catch(() => {});

  return { quoteReference };
}

export async function submitCallbackRequest(input) {
  if (input.honeypot) {
    throw new Error('Submission could not be processed.');
  }

  const fullName = sanitizeText(input.full_name ?? input.name, 120);
  const companyName = sanitizeText(input.company_name ?? input.company, 160);
  const phone = sanitizeText(input.phone, 40);
  const preferredTime = sanitizeText(
    input.preferred_time || 'Morning (09:30 AM - 12:30 PM)',
    120
  );
  const topic = sanitizeText(input.topic || 'Industrial Door Consultation', 200);
  const sourcePage = sanitizeText(input.sourcePage || '/contact', 200);

  if (fullName.length < 2) throw new Error('Please enter your full name (at least 2 characters).');
  if (!isValidPhone(phone)) throw new Error('Please enter a valid phone number (7–15 digits).');
  if (preferredTime.length < 2) throw new Error('Please select or enter a preferred callback time.');

  const dupKey = `callback:${phone}:${preferredTime}`;
  guardDuplicateSubmission(dupKey);
  ensureClientReady();

  const referenceCode = makeRefCode('SPC');
  const { error } = await supabase.from('callback_requests').insert([
    {
      reference_code: referenceCode,
      full_name: fullName,
      company_name: companyName,
      phone,
      preferred_time: preferredTime,
      topic,
      source_page: sourcePage,
      status: 'Pending',
      internal_notes: '',
      is_test_record: Boolean(input.isTestRecord),
    },
  ]);

  if (error) {
    throw new Error(mapSupabaseError(error, 'Failed to schedule callback request in Supabase.'));
  }

  markSubmitted(dupKey);
  return { referenceCode };
}

export async function subscribeNewsletterSupabase(emailRaw, source = 'footer') {
  const email = sanitizeText(emailRaw, 254).toLowerCase();
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid business email address.');
  }

  const dupKey = `newsletter:${email}`;
  guardDuplicateSubmission(dupKey);
  ensureClientReady();

  const { error } = await supabase.from('newsletter_subscribers').insert([
    {
      email,
      source: sanitizeText(source, 100),
      status: 'subscribed',
    },
  ]);

  if (error) {
    if (error.code === '23505') {
      return {
        message: 'You are already subscribed to SP INDUSTRIES technical bulletins and offers.',
      };
    }
    throw new Error(mapSupabaseError(error, 'Could not subscribe right now. Please try again.'));
  }

  markSubmitted(dupKey);
  newsletterApi.subscribe({ email, source }).catch(() => {});

  return {
    message: 'Subscribed successfully to SP INDUSTRIES product bulletins and offers.',
  };
}

// ==============================================================================
// SUPABASE ADMIN AUTHENTICATION & MANAGEMENT OPERATIONS
// ==============================================================================

export async function getAuthorizedAdminProfile(user) {
  if (!user || !supabase) return null;

  const { data: adminRecord, error } = await supabase
    .from('admin_users')
    .select('user_id, email, full_name, role, is_active')
    .eq('user_id', user.id)
    .maybeSingle();

  const hasAppMetaAdmin = ['admin', 'superadmin'].includes(user.app_metadata?.role);

  if (error && !hasAppMetaAdmin) {
    return null;
  }

  if (adminRecord && adminRecord.is_active) {
    return {
      id: adminRecord.user_id,
      email: adminRecord.email || user.email,
      name: adminRecord.full_name || user.email,
      role: adminRecord.role || 'admin',
      authProvider: 'supabase',
    };
  }

  if (hasAppMetaAdmin) {
    return {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.email,
      role: user.app_metadata.role,
      authProvider: 'supabase',
    };
  }

  return null;
}

export async function signInSupabaseAdmin(email, password) {
  ensureClientReady();
  const cleanEmail = sanitizeText(email, 254).toLowerCase();
  if (!isValidEmail(cleanEmail) || !password) {
    throw new Error('Please enter a valid email and password.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    throw new Error(error.message || 'Invalid email or password.');
  }

  const profile = await getAuthorizedAdminProfile(data.user);
  if (!profile) {
    await supabase.auth.signOut();
    throw new Error(
      'Your account is authenticated, but not authorized in admin_users. Ask a Supabase administrator to grant admin access.'
    );
  }

  return profile;
}

export async function signOutSupabaseAdmin() {
  if (supabase) {
    await supabase.auth.signOut();
  }
}

export async function updateSupabasePassword(newPassword) {
  ensureClientReady();
  const { data, error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
  return { message: 'Password updated successfully.', user: data?.user || null };
}

export async function sendSupabasePasswordReset(email, redirectTo) {
  ensureClientReady();
  const cleanEmail = sanitizeText(email, 254).toLowerCase();
  if (!isValidEmail(cleanEmail)) {
    throw new Error('Please enter a valid admin email address first.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
    redirectTo,
  });
  if (error) {
    throw new Error(error.message || 'Unable to send password reset email.');
  }
  return {
    message: `If ${cleanEmail} exists in Supabase Authentication, a password recovery email has been sent.`,
  };
}

export async function fetchSupabaseAdminDashboard() {
  ensureClientReady();
  const [enqRes, quoteRes, cbRes, subRes] = await Promise.all([
    supabase
      .from('contact_enquiries')
      .select('id, reference_code, full_name, company_name, email, phone, subject, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('quotation_requests')
      .select(
        'id, quote_reference, full_name, company_name, product_or_service, quantity, status, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('callback_requests')
      .select('id, reference_code, full_name, phone, preferred_time, status, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('newsletter_subscribers')
      .select('id, status')
      .eq('status', 'subscribed'),
  ]);

  if (enqRes.error) throw new Error(enqRes.error.message);
  if (quoteRes.error) throw new Error(quoteRes.error.message);
  if (cbRes.error) throw new Error(cbRes.error.message);

  const enquiries = enqRes.data || [];
  const quotations = quoteRes.data || [];
  const callbacks = cbRes.data || [];
  const subscribers = subRes.data || [];

  return {
    kpis: {
      totalEnquiries: enquiries.filter((e) => e.status !== 'Spam').length,
      pendingEnquiries: enquiries.filter((e) => e.status === 'Pending').length,
      totalQuotations: quotations.filter((q) => q.status !== 'Spam').length,
      pendingQuotations: quotations.filter((q) => q.status === 'Pending').length,
      totalCallbacks: callbacks.filter((c) => c.status !== 'Spam').length,
      pendingCallbacks: callbacks.filter((c) => c.status === 'Pending').length,
      totalSubscribers: subscribers.length,
    },
    recentEnquiries: enquiries.slice(0, 6),
    recentQuotations: quotations.slice(0, 6),
    recentCallbacks: callbacks.slice(0, 6),
  };
}

export async function fetchSubmissionTable(tableName, { status = '', search = '', dateFrom = '', dateTo = '' } = {}) {
  ensureClientReady();
  let query = supabase.from(tableName).select('*').order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }
  if (dateFrom) {
    query = query.gte('created_at', `${dateFrom}T00:00:00.000Z`);
  }
  if (dateTo) {
    query = query.lte('created_at', `${dateTo}T23:59:59.999Z`);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  let rows = data || [];
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    rows = rows.filter((r) =>
      Object.values(r)
        .filter((v) => typeof v === 'string' || typeof v === 'number')
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }
  return rows;
}

export async function updateSubmissionRow(tableName, id, updates) {
  ensureClientReady();
  const { data, error } = await supabase
    .from(tableName)
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function deleteSubmissionRow(tableName, id) {
  ensureClientReady();
  const { error } = await supabase.from(tableName).delete().eq('id', id);
  if (error) throw new Error(error.message);
  return true;
}
