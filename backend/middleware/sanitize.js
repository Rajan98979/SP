/**
 * Recursively strips MongoDB operator keys ($...) and dotted paths from
 * req.body, req.query, and req.params to mitigate NoSQL injection attacks.
 */
function scrubObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(scrubObject);
  }
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      continue;
    }
    if (typeof val === 'string') {
      clean[key] = val.replace(/\0/g, '').trim();
    } else if (val && typeof val === 'object') {
      clean[key] = scrubObject(val);
    } else {
      clean[key] = val;
    }
  }
  return clean;
}

function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = scrubObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = scrubObject(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = scrubObject(req.params);
  }
  next();
}

module.exports = { sanitizeRequest, scrubObject };
