const { getTransporter, isSmtpConfigured } = require('../config/mailer');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendMailSafe({ to, subject, html, text }) {
  try {
    const transporter = getTransporter();
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"SP INDUSTRIES" <no-reply@spindustries-example.com>',
      to,
      subject,
      text,
      html,
    });
    if (!isSmtpConfigured() && process.env.NODE_ENV !== 'test') {
      console.log(`[MAILER PREVIEW] To: ${to} | Subject: ${subject}`);
    }
    return { delivered: true, mode: isSmtpConfigured() ? 'smtp' : 'preview', messageId: info.messageId };
  } catch (err) {
    console.error('[MAILER ERROR]', err.message);
    return { delivered: false, error: err.message };
  }
}

async function sendEnquiryNotifications(enquiry, settings) {
  const adminRecipient =
    settings?.salesEmail ||
    settings?.email ||
    process.env.ENQUIRY_RECIPIENT_EMAIL ||
    'sales@spindustries-example.com';

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #d1d5db;border-radius:8px;overflow:hidden;">
      <div style="background:#0B1F3A;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">New Business Enquiry — ${escapeHtml(enquiry.enquiryRef)}</h2>
        <p style="margin:6px 0 0;color:#cbd5e1;font-size:13px;">SP INDUSTRIES Customer Enquiry Portal</p>
      </div>
      <div style="padding:20px 24px;background:#ffffff;color:#1f2937;">
        <p><strong>Name:</strong> ${escapeHtml(enquiry.name)}</p>
        <p><strong>Company:</strong> ${escapeHtml(enquiry.company || 'Not specified')}</p>
        <p><strong>Email:</strong> ${escapeHtml(enquiry.email)}</p>
        <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(enquiry.phone)} ${enquiry.whatsapp ? `/ ${escapeHtml(enquiry.whatsapp)}` : ''}</p>
        <p><strong>Product:</strong> ${escapeHtml(enquiry.productName || 'General Enquiry')}</p>
        <p><strong>Subject:</strong> ${escapeHtml(enquiry.subject)}</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;" />
        <p><strong>Message:</strong></p>
        <p style="white-space:pre-line;background:#f8fafc;padding:12px;border-radius:6px;">${escapeHtml(enquiry.message)}</p>
      </div>
    </div>
  `;

  await sendMailSafe({
    to: adminRecipient,
    subject: `[SP INDUSTRIES] New Enquiry (${enquiry.enquiryRef}): ${enquiry.subject}`,
    text: `Ref: ${enquiry.enquiryRef}\nFrom: ${enquiry.name} (${enquiry.email}, ${enquiry.phone})\nMessage: ${enquiry.message}`,
    html: adminHtml,
  });

  const customerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #d1d5db;border-radius:8px;overflow:hidden;">
      <div style="background:#0B1F3A;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">Thank You for Contacting SP INDUSTRIES</h2>
      </div>
      <div style="padding:20px 24px;color:#1f2937;">
        <p>Dear ${escapeHtml(enquiry.name)},</p>
        <p>We have received your industrial enquiry (Reference: <strong>${escapeHtml(enquiry.enquiryRef)}</strong>).</p>
        <p>Our engineering sales team will review your requirements and respond shortly.</p>
        <p style="margin-top:20px;font-size:13px;color:#4b5563;">SP INDUSTRIES — Heavy Doors Manufacturing & Industrial Solutions</p>
      </div>
    </div>
  `;

  return sendMailSafe({
    to: enquiry.email,
    subject: `SP INDUSTRIES Enquiry Confirmation — ${enquiry.enquiryRef}`,
    text: `Thank you ${enquiry.name}, we received your enquiry (${enquiry.enquiryRef}).`,
    html: customerHtml,
  });
}

async function sendQuotationNotifications(quote, settings) {
  const adminRecipient =
    settings?.salesEmail ||
    settings?.email ||
    process.env.ENQUIRY_RECIPIENT_EMAIL ||
    'sales@spindustries-example.com';

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;border:1px solid #d1d5db;border-radius:8px;overflow:hidden;">
      <div style="background:#0B1F3A;color:#ffffff;padding:20px 24px;">
        <h2 style="margin:0;font-size:18px;">New Quotation Request — ${escapeHtml(quote.quoteReference)}</h2>
        <p style="margin:6px 0 0;color:#cbd5e1;font-size:13px;">SP INDUSTRIES RFQ Desk</p>
      </div>
      <div style="padding:20px 24px;color:#1f2937;">
        <p><strong>Customer:</strong> ${escapeHtml(quote.customerName)} — ${escapeHtml(quote.companyName)}</p>
        <p><strong>Contact:</strong> ${escapeHtml(quote.email)} | ${escapeHtml(quote.phone)}</p>
        <p><strong>Industry / Location:</strong> ${escapeHtml(quote.industry)} | ${escapeHtml(quote.projectLocation || 'N/A')}</p>
        <p><strong>Product / Type:</strong> ${escapeHtml(quote.productName)} (${escapeHtml(quote.doorConfiguration)})</p>
        <p><strong>Quantity:</strong> ${quote.quantity} | <strong>Dimensions (mm):</strong> ${escapeHtml(quote.dimensions?.widthMm || '-')} x ${escapeHtml(quote.dimensions?.heightMm || '-')}</p>
        <p><strong>Finish / Fire Rating:</strong> ${escapeHtml(quote.finishPreference)} / ${escapeHtml(quote.fireRatingRequired)}</p>
        <p><strong>Notes:</strong> ${escapeHtml(quote.additionalNotes || 'None')}</p>
      </div>
    </div>
  `;

  await sendMailSafe({
    to: adminRecipient,
    subject: `[SP INDUSTRIES RFQ] ${quote.quoteReference} — ${quote.companyName}`,
    text: `Quote ${quote.quoteReference} from ${quote.customerName} (${quote.companyName}) for ${quote.quantity}x ${quote.productName}.`,
    html: adminHtml,
  });

  return sendMailSafe({
    to: quote.email,
    subject: `Quotation Request Received — ${quote.quoteReference} | SP INDUSTRIES`,
    text: `Dear ${quote.customerName}, your quotation request ${quote.quoteReference} for ${quote.productName} has been logged by SP INDUSTRIES.`,
    html: `<p>Dear ${escapeHtml(quote.customerName)},</p><p>Your quotation request <strong>${escapeHtml(quote.quoteReference)}</strong> has been received. Our estimation engineers will prepare a detailed commercial proposal shortly.</p>`,
  });
}

module.exports = { sendMailSafe, sendEnquiryNotifications, sendQuotationNotifications };
