const PDFDocument = require('pdfkit');

function buildHeader(doc, title, subtitle) {
  doc.rect(0, 0, doc.page.width, 92).fill('#0B1F3A');
  doc.rect(0, 88, doc.page.width, 4).fill('#94A3B8');

  doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold').text('SP INDUSTRIES', 48, 26);
  doc.fillColor('#CBD5E1').fontSize(9.5).font('Helvetica').text(
    'HEAVY DOORS MANUFACTURING & INDUSTRIAL SOLUTIONS',
    48,
    52
  );

  doc.fillColor('#F8FAFC').fontSize(12).font('Helvetica-Bold').text(title, 310, 28, {
    width: 245,
    align: 'right',
  });
  doc.fillColor('#94A3B8').fontSize(9).font('Helvetica').text(subtitle, 310, 48, {
    width: 245,
    align: 'right',
  });
}

function buildFooter(doc, settings) {
  const y = doc.page.height - 52;
  doc.moveTo(48, y - 8).lineTo(doc.page.width - 48, y - 8).strokeColor('#CBD5E1').lineWidth(0.8).stroke();
  doc.fillColor('#475569').fontSize(8).font('Helvetica').text(
    `${settings?.companyName || 'SP INDUSTRIES'} | ${settings?.email || 'sales@spindustries-example.com'} | ${settings?.phone || ''}`,
    48,
    y,
    { width: doc.page.width - 96, align: 'center' }
  );
  doc.fillColor('#64748B').fontSize(7.5).text(
    'Note: Specifications shown are illustrative standard configurations. Verified project GA drawings are issued upon order confirmation.',
    48,
    y + 13,
    { width: doc.page.width - 96, align: 'center' }
  );
}

function streamProductBrochurePdf(res, product, settings) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${product.slug}-datasheet.pdf"`);
  doc.pipe(res);

  buildHeader(doc, 'TECHNICAL DATASHEET', `SKU: ${product.sku || product.slug.toUpperCase()}`);

  let y = 114;
  doc.fillColor('#0B1F3A').fontSize(18).font('Helvetica-Bold').text(product.name, 48, y);
  y = doc.y + 4;

  if (product.category?.name) {
    doc.fillColor('#1E40AF').fontSize(10).font('Helvetica-Bold').text(
      `CATEGORY: ${product.category.name.toUpperCase()}`,
      48,
      y
    );
    y = doc.y + 8;
  }

  doc.fillColor('#334155').fontSize(10.5).font('Helvetica').text(product.description || product.shortDescription, 48, y, {
    width: 500,
    lineGap: 3,
  });
  y = doc.y + 16;

  // Specifications table
  doc.fillColor('#0B1F3A').fontSize(12).font('Helvetica-Bold').text('Technical Specifications (Illustrative)', 48, y);
  y = doc.y + 6;
  doc.fillColor('#64748B').fontSize(8.5).font('Helvetica-Oblique').text(
    product.specsDisclaimer || 'Illustrative standard engineering specification — customizable to site requirements.',
    48,
    y
  );
  y = doc.y + 10;

  (product.specifications || []).forEach((spec, idx) => {
    if (y > 720) {
      buildFooter(doc, settings);
      doc.addPage();
      y = 54;
    }
    const bg = idx % 2 === 0 ? '#F8FAFC' : '#FFFFFF';
    doc.rect(48, y, 500, 22).fill(bg);
    doc.fillColor('#0F172A').fontSize(9.5).font('Helvetica-Bold').text(spec.label, 56, y + 6, { width: 190 });
    doc.fillColor('#334155').fontSize(9.5).font('Helvetica').text(
      `${spec.value}${spec.unit ? ` ${spec.unit}` : ''}`,
      252,
      y + 6,
      { width: 288 }
    );
    y += 22;
  });

  y += 14;
  const sections = [
    ['Available Sizes', (product.availableSizes || []).join(' | ')],
    ['Materials & Core Options', (product.materials || []).join(', ')],
    ['Finishes', (product.finishes || []).join(', ')],
    ['Key Features', (product.keyFeatures || []).map((f) => `- ${f}`).join('\n')],
    ['Primary Applications', (product.applications || []).join(', ')],
  ];

  sections.forEach(([heading, body]) => {
    if (!body) return;
    if (y > 700) {
      buildFooter(doc, settings);
      doc.addPage();
      y = 54;
    }
    doc.fillColor('#0B1F3A').fontSize(11).font('Helvetica-Bold').text(heading, 48, y);
    y = doc.y + 4;
    doc.fillColor('#334155').fontSize(9.5).font('Helvetica').text(body, 48, y, { width: 500, lineGap: 2 });
    y = doc.y + 12;
  });

  buildFooter(doc, settings);
  doc.end();
}

function streamFullCataloguePdf(res, categories, products, settings) {
  const doc = new PDFDocument({ size: 'A4', margin: 48 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="sp-industries-product-catalogue.pdf"');
  doc.pipe(res);

  buildHeader(doc, 'PRODUCT CATALOGUE', `${products.length} Engineered Solutions`);

  let y = 114;
  doc.fillColor('#0B1F3A').fontSize(16).font('Helvetica-Bold').text(
    'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
    48,
    y
  );
  y = doc.y + 6;
  doc.fillColor('#475569').fontSize(10).font('Helvetica').text(
    settings?.aboutSummary ||
      'Complete catalogue of heavy-duty industrial doors, steel doorsets, fire-rated doors, cleanroom doors, acoustic doors, and custom automated access systems.',
    48,
    y,
    { width: 500, lineGap: 3 }
  );
  y = doc.y + 16;

  doc.fillColor('#0B1F3A').fontSize(12).font('Helvetica-Bold').text('Product Categories Overview', 48, y);
  y = doc.y + 6;
  categories.forEach((cat) => {
    doc.fillColor('#1E293B').fontSize(9.5).font('Helvetica-Bold').text(`• ${cat.name}`, 54, y);
    y = doc.y + 2;
  });

  y += 14;
  products.forEach((p, idx) => {
    if (y > 675) {
      buildFooter(doc, settings);
      doc.addPage();
      y = 56;
    }
    doc.rect(48, y, 500, 22).fill('#E2E8F0');
    doc.fillColor('#0B1F3A').fontSize(10.5).font('Helvetica-Bold').text(
      `${idx + 1}. ${p.name} (${p.sku || 'SP-SERIES'})`,
      56,
      y + 5
    );
    y += 28;
    doc.fillColor('#334155').fontSize(9).font('Helvetica').text(p.shortDescription, 52, y, { width: 492 });
    y = doc.y + 6;
    if (p.specifications && p.specifications.length) {
      const quickSpecs = p.specifications
        .slice(0, 4)
        .map((s) => `${s.label}: ${s.value}`)
        .join('  |  ');
      doc.fillColor('#475569').fontSize(8.5).font('Helvetica-Oblique').text(
        `Illustrative Specs: ${quickSpecs}`,
        52,
        y,
        { width: 492 }
      );
      y = doc.y + 12;
    } else {
      y += 8;
    }
  });

  buildFooter(doc, settings);
  doc.end();
}

module.exports = { streamProductBrochurePdf, streamFullCataloguePdf };
